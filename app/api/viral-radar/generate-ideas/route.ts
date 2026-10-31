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
 * POST /api/viral-radar/generate-ideas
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
 * Returns: { ideas: ContentIdea[] }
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

        const credit = await checkAndDeductCredits(session.user.id, 2, 'generate-ideas', '')
        if (!credit.ok) {
            return NextResponse.json(
                { error: 'Insufficient credits', creditsRemaining: credit.remaining },
                { status: 402 }
            )
        }

        const {
            hookText,
            fullContent = '',
            viralElements = [],
            structure = [],
            viralReasoning = '',
            niche = 'general',
            platform = 'any',
            locale = 'en',
        } = body as {
            hookText: string
            fullContent?: string
            viralElements?: string[]
            structure?: string[]
            viralReasoning?: string
            niche?: string
            platform?: string
            locale?: string
        }

        const lang = LOCALE_ENGLISH_NAMES[toLocale(locale)]
        const structureStr = structure.length ? structure.join(' → ') : 'Hook → Content → CTA'
        const elementsStr = viralElements.length ? viralElements.join(', ') : 'engaging hook, clear value'

        const contentRef = fullContent?.trim() ? fullContent.slice(0, 500) : hookText
        const prompt = `You are a viral content strategist. Based on a proven viral video, generate 5-7 new content ideas for the same niche.

ORIGINAL VIRAL VIDEO:
Full script/content: "${contentRef}"
Structure: ${structureStr}
What made it viral: ${viralReasoning || 'Strong hook and valuable content'}
Viral elements: ${elementsStr}
Niche: ${niche}
Platform: ${platform}

Generate in ${lang} 5-7 new content ideas using the SAME viral structure. Each idea must be fresh and original.

Return ONLY valid JSON array:
[
  {
    "title": "catchy video title",
    "hook": "opening line that grabs attention (first 2 sentences)",
    "script_outline": ["Hook", "Setup/Problem", "Core Content", "Example", "CTA"],
    "content_angle": "unique perspective or angle for this idea"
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
                            content: `You are an expert viral content strategist. Generate ideas in ${lang}. Return only valid JSON arrays.`,
                        },
                        { role: 'user', content: prompt },
                    ],
                    temperature: 0.85,
                    max_tokens: 1200,
                })

                const raw = completion.choices[0]?.message?.content ?? ''
                const match = raw.match(/\[[\s\S]*\]/)
                if (match) {
                    ideas = JSON.parse(match[0]) as ContentIdea[]
                }
            } catch {
                ideas = await buildFallbackIdeas('library', fallbackTopic(hookText, niche), locale, 3)
            }
        } else {
            ideas = await buildFallbackIdeas('library', fallbackTopic(hookText, niche), locale, 3)
        }

        return NextResponse.json({
            ideas: ideas.slice(0, 8),
            creditsRemaining: credit.remaining,
        })
    } catch (err) {
        console.error('[generate-ideas]', err)
        return NextResponse.json({ error: 'Idea generation failed' }, { status: 500 })
    }
}

// When niche is the generic default, extract a topic hint from the hookText
function fallbackTopic(hookText: string, niche: string): string | null {
    if (niche !== 'general') return niche
    return hookText.slice(0, 50).replace(/#\w+/g, '').replace(/[^\p{L}\p{N}\s]/gu, '').trim() || null
}
