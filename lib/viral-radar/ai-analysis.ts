import OpenAI from 'openai'
import type { AIInsight, Post } from './types'

const ANALYSIS_PROMPT = `You are an expert viral content analyst specializing in social media trends.

Analyze the following viral post and provide a structured breakdown in JSON format:

Platform: {{platform}}
Caption: {{caption}}
Hashtags: {{hashtags}}
Views: {{views}}
Engagement Rate: {{er}}%
Views multiplier vs account average: {{multiplier}}x

Return ONLY valid JSON with this exact structure:
{
  "hookBreakdown": "2-3 sentences explaining what makes the hook compelling and attention-grabbing",
  "contentStructure": "2-3 sentences describing the format, storytelling structure, or content framework used",
  "storytellingPattern": "Name and describe the narrative pattern (e.g., Problem-Agitate-Solve, Before-After, Listicle, Story-Lesson)",
  "whyViral": "3-4 sentences explaining the key psychological and algorithmic reasons this content likely went viral"
}`

/**
 * Generates AI-powered analysis for a viral post.
 * Returns null if OpenAI is unavailable or the post lacks data.
 */
export async function analyzeViralPost(
    post: Post,
    viewsMultiplier: number,
    engagementRate: number
): Promise<Omit<AIInsight, 'id' | 'postId' | 'generatedAt'> | null> {
    if (!process.env.OPENAI_API_KEY) return null
    if (!post.caption || post.caption.length < 5) return null

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    const erPercent = (engagementRate * 100).toFixed(2)
    const prompt = ANALYSIS_PROMPT
        .replace('{{platform}}', post.platform)
        .replace('{{caption}}', post.caption.slice(0, 400))
        .replace('{{hashtags}}', post.hashtags.slice(0, 10).join(', ') || 'none')
        .replace('{{views}}', post.views.toLocaleString())
        .replace('{{er}}', erPercent)
        .replace('{{multiplier}}', viewsMultiplier.toFixed(1))

    try {
        const response = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [{ role: 'user', content: prompt }],
            response_format: { type: 'json_object' },
            temperature: 0.4,
            max_tokens: 500,
        })

        const raw = response.choices[0]?.message?.content
        if (!raw) return null

        const parsed = JSON.parse(raw)
        return {
            hookBreakdown: parsed.hookBreakdown ?? '',
            contentStructure: parsed.contentStructure ?? '',
            storytellingPattern: parsed.storytellingPattern ?? '',
            whyViral: parsed.whyViral ?? '',
        }
    } catch (err) {
        console.error('[viral-radar] AI analysis failed:', err)
        return null
    }
}

const TREND_PROMPT = `You are an expert viral content strategist.

Multiple creators have posted similar content that all went viral. Analyze the common patterns and generate a trend insight report in JSON format.

Posts sample:
{{posts}}

Return ONLY valid JSON with this exact structure:
{
  "name": "Short catchy trend name (5-8 words)",
  "description": "2 sentences describing what this trend is and why it resonates",
  "commonHook": "The typical opening hook pattern used",
  "contentFormat": "The content format or structure (e.g., 'Quick tips listicle', 'Storytelling with twist ending')",
  "popularNiches": ["niche1", "niche2", "niche3"]
}`

/**
 * Generates a trend insight report from multiple viral posts with similar patterns.
 */
export async function generateTrendInsight(
    posts: Array<{ caption: string; hashtags: string[]; platform: string }>
): Promise<{ name: string; description: string; commonHook: string; contentFormat: string; popularNiches: string[] } | null> {
    if (!process.env.OPENAI_API_KEY) return null
    if (posts.length < 2) return null

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    const postsText = posts.slice(0, 5).map((p, i) =>
        `Post ${i + 1} (${p.platform}): "${p.caption.slice(0, 150)}" | Hashtags: ${p.hashtags.slice(0, 5).join(', ')}`
    ).join('\n')

    const prompt = TREND_PROMPT.replace('{{posts}}', postsText)

    try {
        const response = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [{ role: 'user', content: prompt }],
            response_format: { type: 'json_object' },
            temperature: 0.5,
            max_tokens: 400,
        })

        const raw = response.choices[0]?.message?.content
        if (!raw) return null
        return JSON.parse(raw)
    } catch (err) {
        console.error('[viral-radar] Trend insight generation failed:', err)
        return null
    }
}
