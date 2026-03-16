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

async function loadDatasetContext(slug: string, niche?: string): Promise<string> {
    let contextString = ''
    try {
        const fileName = DATASET_MAP[slug] || (slug.includes('hook') ? 'viral_hooks_dataset.json' : slug.includes('hashtag') ? 'viral_hashtags_dataset.json' : null)
        if (fileName) {
            const data = await loadDataset(fileName)
            if (Array.isArray(data)) {
                const relevant = data.find((item: any) =>
                    item.category?.toLowerCase() === niche?.toLowerCase() ||
                    item.niche?.toLowerCase() === niche?.toLowerCase()
                )
                if (relevant) {
                    contextString += `Here are some proven high-performance examples for this niche: ${JSON.stringify(relevant)}\n\n`
                } else {
                    contextString += `Here are some general viral examples for reference: ${JSON.stringify(data.slice(0, 3))}\n\n`
                }
            }
        }

        // Enhance with Viral Library Database Context
        const viralDBMatches = viralLibraryDB.filter(v => !niche || v.niche.toLowerCase().includes(niche.toLowerCase()))
        if (viralDBMatches.length > 0) {
            const examples = viralDBMatches.slice(0, 2).map(v =>
                `Format: ${v.format}, Hook Framework: ${v.hookType}, Proven Hook: "${v.hookText}", Why it worked: ${v.whyItWorked}`
            ).join('\n')
            contextString += `RECENT VIRAL DATA IN THIS NICHE:\n${examples}`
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

        const context = await loadDatasetContext(toolSlug, input.niche || input.topic)
        console.log(`[AI] Dataset context loaded (${context.length} chars)`)

        const prompt = processor.buildPrompt(input, locale, context)
        if (!prompt) {
            console.error('[AI] Prompt builder returned empty string')
            return { items: [], error: 'Failed to build prompt' }
        }
        console.log(`[AI] Prompt built (${prompt.length} chars)`)

        console.log(`[AI] Calling HF API with model: ${modelToUse}`)
        const startTime = Date.now()

        const completion = await hf.chatCompletion({
            model: modelToUse,
            messages: [
                {
                    role: 'system',
                    content: 'You are an expert social media content creator. Follow instructions precisely. Return only the requested content, no explanations or extra text.',
                },
                {
                    role: 'user',
                    content: prompt,
                },
            ],
            temperature: 0.7,
            max_tokens: 1000,
        })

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
