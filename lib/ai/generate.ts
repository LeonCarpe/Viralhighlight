import OpenAI from 'openai'
import { getAllTools, getToolProcessor } from '@/lib/tools/registry'
import { readFile } from 'fs/promises'
import path from 'path'
import { viralLibraryDB } from '@/lib/data/viral-library-db'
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

// Ordered list of fallback models — first available wins on each call
// Groq limits tokens per model per day, so each extra model is extra capacity when one runs out
const GROQ_MODELS = ['openai/gpt-oss-20b', 'openai/gpt-oss-120b', 'qwen/qwen3.8-27b']

// Last resort when every Groq model fails. Needs HUGGINGFACE_API_KEY with Inference Providers credits;
// without them the call fails fast and we return the same error as before.
type ChatMessage = { role: 'system' | 'user'; content: string }

async function generateWithHuggingFace(messages: ChatMessage[], temperature: number, maxTokens: number): Promise<string> {
    if (!process.env.HUGGINGFACE_API_KEY) return ''
    const model = process.env.HF_FALLBACK_MODEL || 'openai/gpt-oss-120b'
    try {
        const { InferenceClient } = await import('@huggingface/inference')
        const hf = new InferenceClient(process.env.HUGGINGFACE_API_KEY)
        console.log(`[AI] Groq unavailable, trying Hugging Face: ${model}`)
        const completion = await hf.chatCompletion({ model, messages, temperature, max_tokens: maxTokens })
        return (completion.choices[0]?.message?.content || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim()
    } catch (err) {
        console.warn(`[AI] Hugging Face fallback failed: ${err instanceof Error ? err.message : String(err)}`)
        return ''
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

        const groq = new OpenAI({
            apiKey: process.env.GROQ_API_KEY,
            baseURL: 'https://api.groq.com/openai/v1',
        })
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

        const contextBase = input.niche || input.topic || ''
        const context = await loadDatasetContext(toolSlug, input.niche, input.topic)
        console.log(`[AI] Dataset context loaded (${context.length} chars)`)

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

        // Try each model in the fallback list
        let rawOutput = ''
        let modelUsed = modelToUse
        for (const model of [modelToUse, ...GROQ_MODELS.filter(m => m !== modelToUse)]) {
            try {
                console.log(`[AI] Trying model: ${model}`)
                const completion = await groq.chat.completions.create({
                    model,
                    messages,
                    temperature,
                    max_tokens: maxTokens,
                    // Only the gpt-oss reasoning models accept this parameter
                    ...(model.startsWith('openai/gpt-oss') ? { reasoning_effort: 'low' as const } : {}),
                })
                // Reasoning models can return empty content; treat as failure so the next model runs
                rawOutput = (completion.choices[0]?.message?.content || '')
                    .replace(/<think>[\s\S]*?<\/think>/g, '')
                    .trim()
                if (!rawOutput) {
                    throw new Error(`empty content (finish_reason=${completion.choices[0]?.finish_reason})`)
                }
                modelUsed = model
                break
            } catch (modelErr: any) {
                console.warn(`[AI] Model ${model} failed: ${modelErr?.message ?? modelErr}. Trying next...`)
            }
        }

        if (!rawOutput) rawOutput = await generateWithHuggingFace(messages, temperature, maxTokens)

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

        return { items, modelUsed: modelToUse }
    } catch (error: any) {
        console.error('[AI] Exception in generateContent:', error)
        // Return a generic error to the client so we don't expose model names or internal provider errors
        return { items: [], error: t('ai_overloaded'), retryable: true }
    }
}
