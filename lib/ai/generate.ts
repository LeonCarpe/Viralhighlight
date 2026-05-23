import OpenAI from 'openai'
import { getAllTools, getToolProcessor } from '@/lib/tools/registry'
import { readFile } from 'fs/promises'
import path from 'path'
import { viralLibraryDB } from '@/lib/data/viral-library-db'

export interface GenerateOptions {
    toolSlug: string
    input: Record<string, string>
    locale: string
    userPlan?: 'free' | 'pro'
    liveContext?: string
    userId?: string
}

export interface GenerateResult {
    items: string[]
    error?: string
    modelUsed?: string
}

// Map tool characteristics to dataset files
const DATASET_MAP: Record<string, string> = {
    // hooks.json is richer (framework + template + example + engagementScore)
    'hook-generator': 'hooks.json',
    'tiktok-hook-generator': 'hooks.json',
    'youtube-shorts-hook-generator': 'hooks.json',
    // bio-generator benefits from hook psychology as conversion proxy
    'bio-generator': 'hooks.json',
    'hashtag-generator': 'viral_hashtags_dataset.json',
    'video-ideas': 'viral_video_ideas_dataset.json',
    'script-generator': 'viral_video_structures_dataset.json',
    'instagram-hashtag-generator': 'viral_hashtags_dataset.json',
    'youtube-shorts-video-ideas': 'viral_video_ideas_dataset.json',
    'tiktok-video-ideas': 'viral_video_ideas_dataset.json',
    'instagram-video-ideas': 'viral_video_ideas_dataset.json',
    'facebook-hashtag-generator': 'viral_hashtags_dataset.json',
    'linkedin-hashtag-generator': 'viral_hashtags_dataset.json',
}

// Tools that benefit from psychological trigger data
const TRIGGER_TOOLS = new Set([
    'hook-generator', 'tiktok-hook-generator', 'youtube-shorts-hook-generator',
    'caption-generator', 'title-generator', 'tiktok-caption-generator',
    'instagram-caption-generator', 'youtube-title-generator',
    'bio-generator',
])

// Tools that benefit from content format data
const FORMAT_TOOLS = new Set([
    'video-ideas', 'script-generator', 'tiktok-video-ideas', 'youtube-shorts-video-ideas',
    'instagram-video-ideas', 'youtube-video-ideas',
])

// Tools that benefit from content angle data
const ANGLE_TOOLS = new Set([
    'video-ideas', 'viral-trend-detector', 'content-gap-analyzer', 'tiktok-video-ideas',
    'youtube-shorts-video-ideas',
])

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
        const nicheLC = niche?.toLowerCase()
        const topicLC = topic?.toLowerCase()

        // --- Primary dataset (hooks / hashtags / video structures) ---
        const fileName = DATASET_MAP[slug] || (slug.includes('hook') ? 'hooks.json' : slug.includes('hashtag') ? 'viral_hashtags_dataset.json' : null)
        if (fileName) {
            const data = await loadDataset(fileName)
            if (Array.isArray(data)) {
                const nicheMatch = data.filter((item: any) =>
                    item.category?.toLowerCase() === nicheLC ||
                    item.niche?.toLowerCase() === nicheLC ||
                    item.category?.toLowerCase() === topicLC ||
                    item.niche?.toLowerCase() === topicLC
                )
                const sample = (nicheMatch.length > 0 ? nicheMatch : data)
                    .sort(() => 0.5 - Math.random()).slice(0, 3)
                const label = nicheMatch.length > 0 ? 'PROVEN HIGH-PERFORMANCE PATTERNS FOR THIS NICHE' : 'GENERAL VIRAL PATTERNS FOR REFERENCE'
                contextString += `${label}:\n${JSON.stringify(sample, null, 2)}\n\n`
            }
        }

        // --- Viral Library DB (real-world retention analysis) ---
        const searchTerms = [niche, topic].filter(Boolean).map(t => t!.toLowerCase())
        const viralDBMatches = viralLibraryDB.filter(v =>
            searchTerms.some(term => v.niche.toLowerCase().includes(term) || v.caption.toLowerCase().includes(term))
        )
        if (viralDBMatches.length > 0) {
            const examples = viralDBMatches.sort(() => 0.5 - Math.random()).slice(0, 2).map(v =>
                `- Format: ${v.format}\n  Hook Framework: ${v.hookType}\n  Proven Hook: "${v.hookText}"\n  Why it worked: ${v.whyItWorked}\n  Retention Drivers: ${v.retentionDrivers.join(', ')}`
            ).join('\n\n')
            contextString += `REAL-WORLD VIRAL EXAMPLES:\n${examples}\n\n`
        }

        // --- Psychological triggers (hook / caption / title tools) ---
        if (TRIGGER_TOOLS.has(slug)) {
            const triggers = await loadDataset('viral_triggers.json')
            if (Array.isArray(triggers)) {
                const top = triggers
                    .sort((a: any, b: any) => b.powerLevel - a.powerLevel)
                    .slice(0, 3)
                    .map((t: any) => `- ${t.trigger} (powerLevel: ${t.powerLevel})\n  Psychology: ${t.psychologyBehind}\n  Copy formulas: ${t.copyFormulas.slice(0, 2).join(' | ')}`)
                    .join('\n')
                contextString += `PSYCHOLOGICAL TRIGGERS — USE THESE TO ENGINEER ENGAGEMENT:\n${top}\n\n`
            }
        }

        // --- Content formats (video-ideas / script tools) ---
        if (FORMAT_TOOLS.has(slug)) {
            const formats = await loadDataset('viral_formats.json')
            if (Array.isArray(formats)) {
                const top = formats
                    .sort((a: any, b: any) => b.viralPotential - a.viralPotential)
                    .slice(0, 3)
                    .map((f: any) => `- ${f.name}: ${f.description}\n  Structure: ${f.structure.slice(0, 3).join(' → ')}\n  Why it works: ${f.whyItWorks}\n  Tips: ${f.tips.slice(0, 2).join(' | ')}`)
                    .join('\n')
                contextString += `HIGH-VIRAL CONTENT FORMATS — PRIORITIZE THESE:\n${top}\n\n`
            }
        }

        // --- Content angles (video-ideas / trend / gap tools) ---
        if (ANGLE_TOOLS.has(slug)) {
            const angles = await loadDataset('content_angles.json')
            if (Array.isArray(angles)) {
                const nicheAngles = angles.filter((a: any) =>
                    a.niches?.some((n: string) => n.toLowerCase().includes(nicheLC ?? '') || (nicheLC ?? '').includes(n.toLowerCase()))
                )
                const sample = (nicheAngles.length >= 2 ? nicheAngles : angles)
                    .sort(() => 0.5 - Math.random()).slice(0, 2)
                    .map((a: any) => `- ${a.angle}: ${a.description}\n  Hook template: "${a.hook}"\n  Engagement drivers: ${a.engagementDrivers.slice(0, 3).join(', ')}\n  Example topics: ${a.exampleTopics.slice(0, 2).join(' | ')}`)
                    .join('\n')
                contextString += `PROVEN CONTENT ANGLES FOR THIS NICHE:\n${sample}\n\n`
            }
        }

        return contextString
    } catch (err) {
        console.error('Dataset load error:', err)
        return contextString
    }
}

async function loadTopRatedExamples(toolSlug: string, userId: string): Promise<string> {
    try {
        const { sql } = await import('@/lib/db')
        const rows = await sql`
            SELECT results[rated_item_index + 1] AS example
            FROM generation_history
            WHERE user_id = ${userId}
              AND tool_slug = ${toolSlug}
              AND rating = 1
              AND rated_item_index IS NOT NULL
              AND created_at > NOW() - INTERVAL '60 days'
            ORDER BY rated_at DESC
            LIMIT 5
        `.catch(() => [])
        const examples = (rows as any[]).map((r: any) => r.example).filter(Boolean)
        if (examples.length === 0) return ''
        console.log(`[AI] user examples loaded: ${examples.length}`)
        return `PREVIOUSLY APPROVED BY YOU — MATCH THIS QUALITY LEVEL:\n${examples.map((e: string, i: number) => `${i + 1}. ${e}`).join('\n')}\n`
    } catch {
        return ''
    }
}

export function getModelForPlan(plan?: string): string {
    // Groq: 70B for pro, 70B for free (both free on Groq's tier)
    void plan
    return 'llama-3.3-70b-versatile'
}

export async function generateContent(options: GenerateOptions): Promise<GenerateResult> {
    const { toolSlug, input, locale, userPlan = 'free', liveContext, userId } = options
    console.log(`[AI] Starting generation for ${toolSlug}...`)

    try {
        if (!process.env.GROQ_API_KEY) {
            console.error('[AI] CRITICAL: GROQ_API_KEY is missing')
            return { items: [], error: 'API Configuration Error' }
        }

        const groq = new OpenAI({
            apiKey: process.env.GROQ_API_KEY,
            baseURL: 'https://api.groq.com/openai/v1',
        })
        const modelToUse = getModelForPlan(userPlan)
        console.log(`[AI] Plan: ${userPlan}, Model: ${modelToUse}`)

        const allTools = await getAllTools()
        const tool = allTools[toolSlug]
        const toolCategory = tool.category

        if (!tool) {
            console.error(`[AI] Tool not found for slug: ${toolSlug}`)
            return { items: [], error: 'Tool not found' }
        }

        // Validate input (inputSchema is optional)
        if (tool.inputSchema) {
            const parsed = tool.inputSchema.safeParse(input)
            if (!parsed.success) {
                console.error(`[AI] Invalid input for tool ${toolSlug}:`, parsed.error)
                return { items: [], error: 'Invalid input' }
            }
        }

        // Load dynamic processor
        const processor = await getToolProcessor(toolSlug)
        if (!processor || !processor.buildPrompt) {
            console.error(`[AI] Missing processor logic for ${toolSlug}`)
            return { items: [], error: 'Tool logic not initialized' }
        }

        const contextBase = input.niche || input.topic || ''
        const [context, userExamples] = await Promise.all([
            loadDatasetContext(toolSlug, input.niche, input.topic),
            userId ? loadTopRatedExamples(toolSlug, userId) : Promise.resolve(''),
        ])
        const fullContext = [userExamples, context, liveContext].filter(Boolean).join('\n')
        console.log(`[AI] Context: userExamples=${userExamples.length}c dataset=${context.length}c liveContext=${liveContext?.length ?? 0}c total=${fullContext.length}c`)

        const basePrompt = processor.buildPrompt(input, locale, fullContext)
        if (!basePrompt) {
            console.error('[AI] Prompt builder returned empty string')
            return { items: [], error: 'Failed to build prompt' }
        }

        // Append optional advanced fields (goal + extra_context) from the form
        const extras: string[] = []
        if (input.goal) extras.push(`Content goal: ${input.goal}`)
        if (input.extra_context) extras.push(`Additional context: ${input.extra_context}`)
        const prompt = extras.length
            ? `${basePrompt}\n\n[ADDITIONAL REQUIREMENTS: ${extras.join(' | ')}]`
            : basePrompt

        console.log(`[AI] Prompt built (${prompt.length} chars)${extras.length ? ` + ${extras.length} advanced field(s)` : ''}`)

        console.log(`[AI] Calling Groq API with model: ${modelToUse}`)
        const startTime = Date.now()
        const maxTokens = tool.maxTokens ?? 1000

        // Adaptive temperature based on tool type
        let temperature = 0.7
        if (toolCategory === 'ideation' || toolCategory === 'writing') temperature = 0.8
        if (toolCategory === 'analytics') temperature = 0.4

        const completion = await groq.chat.completions.create({
            model: modelToUse,
            messages: [
                {
                    role: 'system',
                    content: `You are the world's most elite Social Media Growth Strategist and Viral Content Systems Architect.
Your expertise lies in combining deep psychology, algorithmic data analysis, and creative pattern-interrupts to generate content that forces engagement.

PHILOPSOPHY:
- We don't "create content"; we engineer psychological reactions.
- Retention is the only metric that matters. Every second must earn its keep.
- Virality is not random; it's the result of high-reward frameworks matched with current cultural zeitgeist.

CRITICAL DIRECTIVES:
1. NO AI CLICHÉS: Never use "Looking for...", "Struggling with...", "Are you tired of...", "Unlock the secret", or "In this video". Start in the action.
2. PUNCHY & RELENTLESS: Use short, impactful sentences. Avoid flowery language.
3. CONCRETE DATA: Use exact numbers, timeframes, and results. Specificity breeds authority.
4. TREND INTEGRATION: If real viral data is provided, synthesize the patterns (pacing, hooks, visual cues) into your response.
5. LOCALIZATION: Write with native flair in the requested language (${locale}). Avoid formal or robotic translations.

Return only the requested content. No conversational filler.`,
                },
                {
                    role: 'user',
                    content: prompt,
                },
            ],
            temperature,
            max_tokens: maxTokens,
        })

        const duration = Date.now() - startTime
        console.log(`[AI] Groq response received in ${duration}ms`)

        const rawOutput = completion.choices[0]?.message?.content || ''
        if (!rawOutput) {
            console.error('[AI] Empty output from model')
            return { items: [], error: 'AI returned empty result' }
        }
        console.log(`[AI] Raw output received (${rawOutput.length} chars)`)

        const items = processor.parseOutput ? processor.parseOutput(rawOutput) : [rawOutput]
        console.log(`[AI] Generated ${items.length} items`)

        if (items.length === 0) {
            console.warn('[AI] Parser returned 0 items. Raw output:', rawOutput.substring(0, 200))
            return { items: [], error: 'Format parsing failed' }
        }

        return { items, modelUsed: modelToUse }
    } catch (error: any) {
        console.error('[AI] Exception in generateContent:', error)
        return { items: [], error: `Generation failed: ${error.message || String(error)}` }
    }
}
