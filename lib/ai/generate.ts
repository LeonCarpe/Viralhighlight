import OpenAI from 'openai'
import { getAllTools, getToolProcessor } from '@/lib/tools/registry'
import { readFile } from 'fs/promises'
import path from 'path'

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
})

export interface GenerateOptions {
    toolSlug: string
    input: Record<string, string>
    locale: string
}

export interface GenerateResult {
    items: string[]
    error?: string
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

import { viralLibraryDB } from '@/lib/data/viral-library-db'

// Module-level cache for dataset files (static JSON, safe to cache)
const datasetCache = new Map<string, unknown>()

async function loadDataset(fileName: string): Promise<unknown | null> {
    if (datasetCache.has(fileName)) return datasetCache.get(fileName)!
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

export async function generateContent(options: GenerateOptions): Promise<GenerateResult> {
    const { toolSlug, input, locale } = options

    const allTools = await getAllTools()
    const tool = allTools[toolSlug]

    if (!tool) {
        return { items: [], error: 'Tool not found' }
    }

    // Validate input (inputSchema is optional; skip validation for core tools without schema)
    if (tool.inputSchema) {
        const parsed = tool.inputSchema.safeParse(input)
        if (!parsed.success) {
            return { items: [], error: 'Invalid input' }
        }
    }

    // Load dynamic processor
    const processor = await getToolProcessor(toolSlug)
    if (!processor || !processor.buildPrompt) {
        console.error(`Missing processor logic for ${toolSlug}`)
        return { items: [], error: 'Tool logic not initialized' }
    }

    try {
        const context = await loadDatasetContext(toolSlug, input.niche || input.topic)
        const prompt = processor.buildPrompt(input, locale, context)

        const completion = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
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
            temperature: 0.85,
            max_tokens: 1200,
        })

        const rawOutput = completion.choices[0]?.message?.content || ''
        const items = processor.parseOutput ? processor.parseOutput(rawOutput) : [rawOutput]

        return { items }
    } catch (error) {
        console.error('Generation error:', error)
        return { items: [], error: 'Generation failed. Please try again.' }
    }
}
