import { chatWithFallback, GROQ_MODELS, type ChatMessage } from '@/lib/ai/chat'
import { getAllTools, getToolProcessor } from '@/lib/tools/registry'
import { readFile } from 'fs/promises'
import path from 'path'
import { viralLibraryDB } from '@/lib/data/viral-library-db'
import { detectTrendPlatform, getCurrentTrendsContext } from '@/lib/data/current-trends'
import { LOCALE_ENGLISH_NAMES, toLocale } from '@/lib/i18n/locales'
import { getServerTranslator } from '@/lib/i18n/messages'

export interface GenerateOptions {
    toolSlug: string
    input: Record<string, string>
    locale: string
    userPlan?: 'free' | 'pro'
    liveContext?: string
}

export interface GenerateResult {
    items: string[]
    error?: string
    modelUsed?: string
    retryable?: boolean
}

const MAX_GENERATION_ATTEMPTS = 3
const RETRY_BASE_DELAY_MS = 1500

// Map tool characteristics to dataset files
const DATASET_MAP: Record<string, string> = {
    'hook-generator': 'viral_hooks_dataset.json',
    'hashtag-generator': 'viral_hashtags_dataset.json',
    'video-ideas': 'viral_video_ideas_dataset.json',
    'script-generator': 'viral_video_structures_dataset.json',
    'tiktok-hook-generator': 'viral_hooks_dataset.json',
    'instagram-hashtag-generator': 'viral_hashtags_dataset.json',
    'youtube-shorts-hook-generator': 'viral_hooks_dataset.json',
    'youtube-shorts-video-ideas': 'viral_video_ideas_dataset.json',
    'tiktok-video-ideas': 'viral_video_ideas_dataset.json',
    'instagram-video-ideas': 'viral_video_ideas_dataset.json',
    'facebook-hashtag-generator': 'viral_hashtags_dataset.json',
    'linkedin-hashtag-generator': 'viral_hashtags_dataset.json',
}

// Module-level cache for dataset files
const datasetCache = new Map<string, any>()

async function loadDataset(fileName: string): Promise<any | null> {
    if (datasetCache.has(fileName)) return datasetCache.get(fileName)
    try {
        const filePath = path.join(process.cwd(), 'lib/data', fileName)
        const raw = await readFile(filePath, 'utf-8')
        const data = JSON.parse(raw)
        datasetCache.set(fileName, data)
        return data
    } catch {
        return null
    }
}

async function loadDatasetContext(slug: string, niche?: string, topic?: string): Promise<string> {
    let contextString = ''
    try {
        const fileName =
            DATASET_MAP[slug] ||
            (slug.includes('hook')
                ? 'viral_hooks_dataset.json'
                : slug.includes('hashtag')
                  ? 'viral_hashtags_dataset.json'
                  : null)

        if (fileName) {
            const data = await loadDataset(fileName)
            if (Array.isArray(data)) {
                // Find niche-specific examples first
                const nicheMatch = data.filter(
                    (item: any) =>
                        item.category?.toLowerCase() === niche?.toLowerCase() ||
                        item.niche?.toLowerCase() === niche?.toLowerCase() ||
                        item.category?.toLowerCase() === topic?.toLowerCase()
                )

                if (nicheMatch.length > 0) {
                    // Use a random sample from the niche to improve variety
                    const sample = nicheMatch.sort(() => 0.5 - Math.random()).slice(0, 3)
                    contextString += `PROVEN HIGH-PERFORMANCE PATTERNS FOR THIS NICHE:\n${JSON.stringify(sample, null, 2)}\n\n`
                } else {
                    // Fallback to general high-performers
                    const generalSample = data.sort(() => 0.5 - Math.random()).slice(0, 3)
                    contextString += `GENERAL VIRAL PATTERNS FOR REFERENCE:\n${JSON.stringify(generalSample, null, 2)}\n\n`
                }
            }
        }

        // Enhance with Viral Library Database Context (Real World Analysis)
        const searchTerms = [niche, topic].filter(Boolean).map(t => t!.toLowerCase())
        const viralDBMatches = viralLibraryDB.filter(v =>
            searchTerms.some(term => v.niche.toLowerCase().includes(term) || v.caption.toLowerCase().includes(term))
        )

        if (viralDBMatches.length > 0) {
            const examples = viralDBMatches
                .sort(() => 0.5 - Math.random())
                .slice(0, 3)
                .map(
                    v =>
                        `- Format: ${v.format}\n  Hook Framework: ${v.hookType}\n  Proven Hook: "${v.hookText}"\n  Why it worked: ${v.whyItWorked}\n  Retention Drivers: ${v.retentionDrivers.join(', ')}`
                )
                .join('\n\n')
            contextString += `RECENT VIRAL DATA & RETENTION ANALYSIS:\n${examples}\n`
        }

        return contextString
    } catch (err) {
        console.error('Dataset load error:', err)
        return contextString
    }
}

export function getModelForPlan(plan?: string): string {
    void plan
    return GROQ_MODELS[0]
}

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

// Retries only transient AI failures (empty output, provider errors), with linear backoff
export async function generateContent(options: GenerateOptions): Promise<GenerateResult> {
    let result = await generateContentOnce(options)
    for (let attempt = 1; result.retryable && attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
        console.warn(`[AI] Retrying ${options.toolSlug} (attempt ${attempt + 1}/${MAX_GENERATION_ATTEMPTS})`)
        await sleep(RETRY_BASE_DELAY_MS * attempt)
        result = await generateContentOnce(options)
    }
    return result
}

async function generateContentOnce(options: GenerateOptions): Promise<GenerateResult> {
    const { toolSlug, input, locale, userPlan = 'free' } = options
    const outputLanguage = LOCALE_ENGLISH_NAMES[toLocale(locale)]
    const t = await getServerTranslator(toLocale(locale), 'api_errors')
    console.log(`[AI] Starting generation for ${toolSlug}...`)

    try {
        if (!process.env.GROQ_API_KEY) {
            console.error('[AI] CRITICAL: GROQ_API_KEY is missing')
            return { items: [], error: t('generation_failed') }
        }

        const modelToUse = getModelForPlan(userPlan)
        console.log(`[AI] Plan: ${userPlan}, Model: ${modelToUse}`)

        const allTools = await getAllTools()
        const tool = allTools[toolSlug]
        if (!tool) {
            console.error(`[AI] Tool not found for slug: ${toolSlug}`)
            return { items: [], error: t('tool_not_found') }
        }
        const toolCategory = tool.category

        // Validate input (inputSchema is optional)
        if (tool.inputSchema) {
            const parsed = tool.inputSchema.safeParse(input)
            if (!parsed.success) {
                console.error(`[AI] Invalid input for tool ${toolSlug}:`, parsed.error)
                return { items: [], error: t('invalid_input') }
            }
        }

        // Load dynamic processor
        const processor = await getToolProcessor(toolSlug)
        if (!processor || !processor.buildPrompt) {
            console.error(`[AI] Missing processor logic for ${toolSlug}`)
            return { items: [], error: t('generation_failed') }
        }

        const datasetContext = await loadDatasetContext(toolSlug, input.niche, input.topic)
        // Dated trends only apply to timely tools; the trend detector gets a bigger block
        const trendsContext = getCurrentTrendsContext({
            platform: detectTrendPlatform(input.platform, toolSlug),
            niche: input.niche || input.topic,
            limit: toolSlug === 'viral-trend-detector' ? 12 : 6,
        })
        // Order: real viral posts from our DB (liveContext), dated trends, then the static datasets
        const context = [options.liveContext, trendsContext, datasetContext].filter(Boolean).join('\n\n')
        console.log(
            `[AI] Context loaded (${context.length} chars: live=${options.liveContext?.length ?? 0}, trends=${trendsContext.length}, dataset=${datasetContext.length})`
        )

        const basePrompt = processor.buildPrompt(input, locale, context)
        if (!basePrompt) {
            console.error('[AI] Prompt builder returned empty string')
            return { items: [], error: t('generation_failed') }
        }

        // Append optional advanced fields (goal + extra_context) from the form
        const extras: string[] = []
        if (input.goal) extras.push(`Content goal: ${input.goal}`)
        if (input.extra_context) extras.push(`Additional context: ${input.extra_context}`)
        const prompt = extras.length ? `${basePrompt}\n\n[ADDITIONAL REQUIREMENTS: ${extras.join(' | ')}]` : basePrompt

        console.log(
            `[AI] Prompt built (${prompt.length} chars)${extras.length ? ` + ${extras.length} advanced field(s)` : ''}`
        )

        console.log(`[AI] Calling Groq API, trying models in order...`)
        const startTime = Date.now()
        const maxTokens = tool.maxTokens ?? 1000

        // Adaptive temperature based on tool type
        let temperature = 0.7
        if (toolCategory === 'ideation' || toolCategory === 'writing') temperature = 0.8
        if (toolCategory === 'analytics') temperature = 0.4

        const messages: ChatMessage[] = [
            {
                role: 'system',
                content: `You are the world's most elite Social Media Growth Strategist and Viral Content Systems Architect.
Your expertise lies in combining deep psychology, algorithmic data analysis, and creative pattern-interrupts to generate content that forces engagement.

CRITICAL DIRECTIVES:
1. NO AI CLICHÉS: Never use "Looking for...", "Struggling with...", "Are you tired of...", "Unlock the secret", or "In this video". Start in the action.
2. PUNCHY & RELENTLESS: Use short, impactful sentences. Avoid flowery language.
3. CONCRETE DATA: Use exact numbers, timeframes, and results. Specificity breeds authority.
4. AVOID REASONING BLOCKS: Do not output any <think> or reasoning blocks. Output only the requested content.
5. LOCALIZATION: Write all output in ${outputLanguage}, with native flair. Avoid formal or robotic translations. Keep hashtags, brand names and @handles as they are.
6. NO FABRICATED DATA: Never invent statistics, percentages, follower counts, or claims about real accounts. If a number is needed and not provided, use a placeholder like [X] and label it as an estimate.

Return only the requested content. No conversational filler.`,
            },
            { role: 'user', content: prompt },
        ]

        // Groq models in order, then Hugging Face as a last resort (see lib/ai/chat.ts)
        const ai = await chatWithFallback({ messages, temperature, maxTokens, preferredModel: modelToUse })
        const rawOutput = ai?.content ?? ''

        if (!rawOutput) {
            return {
                items: [],
                retryable: true,
                error: t('ai_unavailable'),
            }
        }

        const duration = Date.now() - startTime
        console.log(`[AI] Groq response received in ${duration}ms`)

        console.log(`[AI] Raw output received (${rawOutput.length} chars)`)

        const items = processor.parseOutput ? processor.parseOutput(rawOutput) : [rawOutput]
        console.log(`[AI] Generated ${items.length} items`)

        if (items.length === 0) {
            console.warn('[AI] Parser returned 0 items. Raw output:', rawOutput.substring(0, 200))
            return { items: [], error: t('generation_failed') }
        }

        return { items, modelUsed: ai?.model ?? modelToUse }
    } catch (error: any) {
        console.error('[AI] Exception in generateContent:', error)
        // Return a generic error to the client so we don't expose model names or internal provider errors
        return { items: [], error: t('ai_overloaded'), retryable: true }
    }
}
