import { InferenceClient } from '@huggingface/inference'
import { getAllTools, getToolProcessor } from '@/lib/tools/registry'
import { readFile } from 'fs/promises'
import path from 'path'
import { viralLibraryDB } from '@/lib/data/viral-library-db'

export interface GenerateOptions {
    toolSlug: string
    input: Record<string, string>
    locale: string
    userPlan?: 'free' | 'pro'
}

export interface GenerateResult {
    items: string[]
    error?: string
    modelUsed?: string
}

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
        const fileName = DATASET_MAP[slug] || (slug.includes('hook') ? 'viral_hooks_dataset.json' : slug.includes('hashtag') ? 'viral_hashtags_dataset.json' : null)

        if (fileName) {
            const data = await loadDataset(fileName)
            if (Array.isArray(data)) {
                // Find niche-specific examples first
                const nicheMatch = data.filter((item: any) =>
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
            const examples = viralDBMatches.sort(() => 0.5 - Math.random()).slice(0, 3).map(v =>
                `- Format: ${v.format}\n  Hook Framework: ${v.hookType}\n  Proven Hook: "${v.hookText}"\n  Why it worked: ${v.whyItWorked}\n  Retention Drivers: ${v.retentionDrivers.join(', ')}`
            ).join('\n\n')
            contextString += `RECENT VIRAL DATA & RETENTION ANALYSIS:\n${examples}\n`
        }

        return contextString
    } catch (err) {
        console.error('Dataset load error:', err)
        return contextString
    }
}

export function getModelForPlan(plan?: string): string {
    // Both plans use Llama 3.1 8B for stability
    return 'meta-llama/Llama-3.1-8B-Instruct'
}

export async function generateContent(options: GenerateOptions): Promise<GenerateResult> {
    const { toolSlug, input, locale, userPlan = 'free' } = options
    console.log(`[AI] Starting generation for ${toolSlug}...`)

    try {
        if (!process.env.HUGGINGFACE_API_KEY) {
            console.error('[AI] CRITICAL: HUGGINGFACE_API_KEY is missing')
            return { items: [], error: 'API Configuration Error' }
        }

        const hf = new InferenceClient(process.env.HUGGINGFACE_API_KEY)
        const modelToUse = getModelForPlan(userPlan)
        console.log(`[AI] Plan: ${userPlan}, Model: ${modelToUse}`)

        const allTools = await getAllTools()
        const tool = allTools[toolSlug]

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
        console.log(`[AI] Dataset context loaded (${context.length} chars)`)

        const basePrompt = processor.buildPrompt(input, locale, context)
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

        console.log(`[AI] Calling HF API with model: ${modelToUse}`)
        const startTime = Date.now()
        const maxTokens = tool.maxTokens ?? 1000

        const hfCall = hf.chatCompletion({
            model: modelToUse,
            messages: [
                {
                    role: 'system',
                    content: `You are a world-class Social Media Growth Strategist and Viral Content Creator.
Your goal is to generate content that stops the scroll, triggers high retention, and maximizes engagement (likes, saves, shares).

GUIDELINES:
1. Avoid generic, boring, or "AI-sounding" intros.
2. Use Pattern Interrupts: start with something unexpected or a bold claim.
3. Specificity is King: use exact numbers and concrete results whenever possible.
4. Psychological Triggers: use curiosity gaps, loss aversion, or authority anchoring.
5. NO CLICHÉS: Never use "Unlock the secret", "Are you tired of...", or "In this video...".
6. Be punchy: shorter, more impactful sentences perform better.

Follow instructions precisely. Return only the requested content.`,
                },
                {
                    role: 'user',
                    content: prompt,
                },
            ],
            temperature: 0.7,
            max_tokens: maxTokens,
        })

        const timeoutPromise = new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('AI request timed out after 25s')), 25000)
        )

        const completion = await Promise.race([hfCall, timeoutPromise])

        const duration = Date.now() - startTime
        console.log(`[AI] HF Response received in ${duration}ms`)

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
