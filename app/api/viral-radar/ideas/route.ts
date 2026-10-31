import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { checkAndDeductCredits } from '@/lib/credits/service'
import { InferenceClient } from '@huggingface/inference'
import { getModelForPlan } from '@/lib/ai/generate'
import { sql } from '@/lib/db'
import { LOCALE_ENGLISH_NAMES, toLocale } from '@/lib/i18n/locales'
import { buildFallbackIdeas } from '@/lib/i18n/fallback-ideas'

const hf = new InferenceClient(process.env.HUGGINGFACE_API_KEY)

export interface ContentIdea {
    title: string
    hook: string
    script_outline: string[]
    content_angle: string
}

/**
 * POST /api/viral-radar/ideas
 *
 * Generates 5-8 content ideas based on a viral video's structure.
 * Ideas maintain the same hook pattern and script architecture.
 *
 * Body:
 *   {
 *     hookText: string
 *     viralElements?: string[]
 *     structure?: string[]
 *     viralReasoning?: string
 *     niche?: string
 *     platform?: string
 *     locale?: Locale (any of LOCALES)
 *   }
 *
 * Cost: 1 credit
 */
export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => null)
        if (!body?.hookText) {
            return NextResponse.json({ error: 'Missing hookText' }, { status: 400 })
        }

        const session = await getServerSession(authOptions)
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const userRow = await sql`SELECT plan FROM users WHERE id = ${session.user.id} LIMIT 1`
        const plan = userRow[0]?.plan ?? 'free'

        const credit = await checkAndDeductCredits(session.user.id, 2, 'idea-generation', '')
        if (!credit.ok) {
            return NextResponse.json(
                { error: 'Insufficient credits', creditsRemaining: credit.remaining },
                { status: 402 }
            )
        }

        const {
            hookText,
            viralElements = [],
            structure = [],
            viralReasoning = '',
            niche = 'general',
            platform = 'instagram',
            locale = 'en',
        } = body as {
            hookText: string
            viralElements?: string[]
            structure?: string[]
            viralReasoning?: string
            niche?: string
            platform?: string
            locale?: string
        }

        const lang = LOCALE_ENGLISH_NAMES[toLocale(locale)]
        const structureStr = structure.length ? structure.join(' → ') : 'Hook → Content → CTA'
        const elementsStr = viralElements.length ? viralElements.join(', ') : 'strong hook, clear value'

        const prompt = `You are an expert viral content strategist for ${platform}. Based on a proven viral video, generate 5-7 new content ideas that use the same hook pattern and structure.

ORIGINAL VIRAL VIDEO:
Hook: "${hookText}"
Structure: ${structureStr}
What made it viral: ${viralReasoning || 'Strong hook, clear value, relatable content'}
Viral elements: ${elementsStr}
Niche: ${niche}

Generate 5-7 FRESH and ORIGINAL ideas in ${lang}. Each must use the same structural pattern but explore a different angle or sub-topic.

Return ONLY a valid JSON array:
[
  {
    "title": "short catchy title",
    "hook": "opening line that grabs attention (first 1-2 sentences of the video)",
    "script_outline": ["Hook", "Setup", "Core insight", "Example", "CTA"],
    "content_angle": "the unique perspective or angle that makes this idea different"
  }
]`

        let ideas: ContentIdea[] = []

        if (process.env.HUGGINGFACE_API_KEY) {
            try {
                const model = getModelForPlan(plan)
                const completion = await hf.chatCompletion({
                    model,
                    messages: [
                        {
                            role: 'system',
                            content: `You are an expert viral content strategist for ${platform}. Generate ideas in ${lang}. Return only valid JSON arrays, no other text.`,
                        },
                        { role: 'user', content: prompt },
                    ],
                    temperature: 0.85,
                    max_tokens: 1400,
                })

                const raw = completion.choices[0]?.message?.content ?? ''
                const match = raw.match(/\[[\s\S]*\]/)
                if (match) {
                    ideas = JSON.parse(match[0]) as ContentIdea[]
                }
            } catch {
                ideas = await buildFallbackIdeas('radar', niche, locale, 5)
            }
        } else {
            ideas = await buildFallbackIdeas('radar', niche, locale, 5)
        }

        return NextResponse.json({
            ideas: ideas.slice(0, 8),
            creditsRemaining: credit.remaining,
        })
    } catch (err) {
        console.error('[/api/viral-radar/ideas]', err)
        return NextResponse.json({ error: 'Idea generation failed' }, { status: 500 })
    }
}
