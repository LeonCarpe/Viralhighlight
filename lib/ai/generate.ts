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
    sessionHistory?: Array<{niche?: string; topic?: string; result: string}>
}

export interface GenerateResult {
    items: string[]
    error?: string
    modelUsed?: string
}

// Map tool characteristics to dataset files
const DATASET_MAP: Record<string, string> = {
    'hook-generator': 'hooks.json',
    'hashtag-generator': 'viral_hashtags_dataset.json',
    'video-ideas': 'viral_video_ideas_dataset.json',
    'script-generator': 'viral_video_structures_dataset.json',
    'tiktok-hook-generator': 'hooks.json',
    'instagram-hashtag-generator': 'viral_hashtags_dataset.json',
    'youtube-shorts-hook-generator': 'hooks.json',
    'youtube-shorts-video-ideas': 'viral_video_ideas_dataset.json',
    'tiktok-video-ideas': 'viral_video_ideas_dataset.json',
    'instagram-video-ideas': 'viral_video_ideas_dataset.json',
    'facebook-hashtag-generator': 'viral_hashtags_dataset.json',
    'linkedin-hashtag-generator': 'viral_hashtags_dataset.json',
    'bio-generator': 'hooks.json',
}

// Module-level cache for dataset files
const datasetCache = new Map<string, any>()

// Tool sets for selective dataset loading
const TRIGGER_TOOLS = new Set(['hook-generator', 'tiktok-hook-generator', 'youtube-shorts-hook-generator', 'caption-generator', 'title-generator'])
const FORMAT_TOOLS = new Set(['video-ideas', 'script-generator', 'tiktok-video-ideas', 'instagram-video-ideas', 'youtube-shorts-video-ideas'])
const ANGLE_TOOLS = new Set(['video-ideas', 'content-gap-analyzer', 'viral-trend-detector', 'tiktok-video-ideas'])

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
        const fileName = DATASET_MAP[slug] || (slug.includes('hook') ? 'viral_hooks_dataset.json' : slug.includes('hashtag') ? 'viral_hashtags_dataset.json' : null)

        if (fileName) {
            const data = await loadDataset(fileName)
            if (Array.isArray(data)) {
                // Find niche-specific examples first
                const nicheMatch = data.filter((item: any) =>
                    item.category?.toLowerCase() === niche?.toLowerCase() ||
                    item.niche?.toLowerCase() === niche?.toLowerCase() ||
                    item.category?.toLowerCase() === topic?.toLowerCase() ||
                    item.niche?.toLowerCase() === topic?.toLowerCase()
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
            const examples = viralDBMatches.sort((a, b) => (b.viralityScore ?? 0) - (a.viralityScore ?? 0)).slice(0, 2).map(v =>
                `- Virality Score: ${v.viralityScore ?? 'N/A'}/100 | Format: ${v.format} | Platform: ${v.platform ?? 'unknown'}\n` +
                `  Hook (${v.hookType}): "${v.hookText}"\n` +
                `  Hook Psychology: ${v.hookBreakdown ?? 'N/A'}\n` +
                `  Content Structure: ${v.contentStructure ?? 'N/A'}\n` +
                `  Pattern Tags: ${(v.patternTags ?? []).join(', ') || 'N/A'}\n` +
                `  Why it worked: ${v.whyItWorked}\n` +
                `  Retention Drivers: ${v.retentionDrivers.join(', ')}`
            ).join('\n\n')
            contextString += `RECENT VIRAL DATA & RETENTION ANALYSIS:\n${examples}\n`
        }

        // Viral Triggers — for hook and caption tools
        if (TRIGGER_TOOLS.has(slug)) {
            const triggers = await loadDataset('viral_triggers.json')
            if (Array.isArray(triggers)) {
                const top = triggers
                    .filter((t: any) => !niche || (t.niches && t.niches.includes(niche?.toLowerCase())) || t.category === 'cognitive')
                    .sort((a: any, b: any) => (b.powerLevel ?? 0) - (a.powerLevel ?? 0))
                    .slice(0, 3)
                if (top.length > 0) {
                    contextString += `PSYCHOLOGICAL TRIGGER ARSENAL (highest power level for this niche):\n`
                    top.forEach((t: any) => {
                        contextString += `• ${t.trigger} (power:${t.powerLevel ?? 0}) — ${t.psychologyBehind}\n`
                        if (t.copyFormulas && t.copyFormulas.length > 0) {
                            contextString += `  Copy formulas: ${t.copyFormulas.slice(0, 2).join(' | ')}\n`
                        }
                    })
                    contextString += '\n'
                }
            }
        }

        // Viral Formats — for ideation and script tools
        if (FORMAT_TOOLS.has(slug)) {
            const formats = await loadDataset('viral_formats.json')
            if (Array.isArray(formats)) {
                const top = formats
                    .filter((f: any) => !niche || (f.bestNiches && f.bestNiches.includes(niche?.toLowerCase())))
                    .sort((a: any, b: any) => (b.viralPotential ?? 0) - (a.viralPotential ?? 0))
                    .slice(0, 3)
                if (top.length > 0) {
                    contextString += `HIGHEST VIRAL POTENTIAL FORMATS FOR THIS NICHE:\n`
                    top.forEach((f: any) => {
                        contextString += `• ${f.name} (viral:${f.viralPotential ?? 0}) — ${f.whyItWorks}\n`
                        if (f.structure && f.structure.length > 0) {
                            contextString += `  Structure: ${f.structure.join(' → ')}\n`
                        }
                    })
                    contextString += '\n'
                }
            }
        }

        // Content Angles — for ideation tools
        if (ANGLE_TOOLS.has(slug)) {
            const angles = await loadDataset('content_angles.json')
            if (Array.isArray(angles)) {
                const top = angles
                    .filter((a: any) => !niche || (a.niches && a.niches.includes(niche?.toLowerCase())))
                    .sort(() => 0.5 - Math.random())
                    .slice(0, 2)
                if (top.length > 0) {
                    contextString += `HIGH-ENGAGEMENT CONTENT ANGLES:\n`
                    top.forEach((a: any) => {
                        contextString += `• ${a.angle} — ${a.description}\n`
                        if (a.hook) {
                            contextString += `  Hook template: "${a.hook}"\n`
                        }
                        if (a.engagementDrivers && a.engagementDrivers.length > 0) {
                            contextString += `  Engagement drivers: ${a.engagementDrivers.join(', ')}\n`
                        }
                    })
                    contextString += '\n'
                }
            }
        }

        return contextString
    } catch (err) {
        console.error('Dataset load error:', err)
        return contextString
    }
}

export function getModelForPlan(plan?: string): string {
    // Groq: 70B for pro, 70B for free (both free on Groq's tier)
    void plan
    return 'llama-3.3-70b-versatile'
}

async function loadTopRatedExamples(userId: string, toolSlug: string, niche?: string): Promise<string> {
    try {
        const { sql } = await import('@/lib/db')
        const rows = await sql`
            SELECT input_data, results, rated_item_index
            FROM generation_history
            WHERE user_id = ${userId}
              AND tool_slug = ${toolSlug}
              AND rating = 1
              AND rated_item_index IS NOT NULL
              AND created_at > NOW() - INTERVAL '60 days'
            ORDER BY rated_at DESC
            LIMIT 5
        `.catch(() => [])
        const rated = rows as any[]
        if (rated.length === 0) return ''
        const examples = rated.map(r => {
            const item = (r.results as string[])?.[r.rated_item_index]
            const inputNiche = r.input_data?.niche || r.input_data?.topic || ''
            return item ? `• [Rated highly by you for "${inputNiche}"]: "${item.slice(0, 120)}"` : null
        }).filter(Boolean)
        if (examples.length === 0) return ''
        return `PREVIOUSLY APPROVED BY YOU (match this quality level):\n${examples.join('\n')}\n\n`
    } catch (err) {
        console.error('[AI] Failed to load top-rated examples:', err)
        return ''
    }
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
        const context = await loadDatasetContext(toolSlug, input.niche, input.topic)
        console.log(`[AI] Dataset context loaded (${context.length} chars)${liveContext ? ` + live context (${liveContext.length} chars)` : ''}`)

        let userExamples = ''
        if (userId) {
            userExamples = await loadTopRatedExamples(userId, toolSlug, input.niche || input.topic)
        }

        const fullContext = [context, userExamples, liveContext].filter(Boolean).join('\n')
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
