import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { checkAndDeductCredits } from '@/lib/credits/service'
import { InferenceClient } from '@huggingface/inference'
import { getModelForPlan } from '@/lib/ai/generate'
import { sql } from '@/lib/db'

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
 *     locale?: 'en' | 'es'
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

        const credit = await checkAndDeductCredits(session.user.id, 1, 'generate-ideas', '')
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
            platform = 'any',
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

        const lang = locale === 'es' ? 'Spanish' : 'English'
        const structureStr = structure.length ? structure.join(' → ') : 'Hook → Content → CTA'
        const elementsStr = viralElements.length ? viralElements.join(', ') : 'engaging hook, clear value'

        const prompt = `You are a viral content strategist. Based on a proven viral video, generate 5-7 new content ideas for the same niche.

ORIGINAL VIRAL VIDEO:
Hook: "${hookText}"
Structure: ${structureStr}
What made it viral: ${viralReasoning || 'Strong hook and valuable content'}
Viral elements: ${elementsStr}
Niche: ${niche}
Platform: ${platform}

Generate ${locale === 'es' ? 'in Spanish' : 'in English'} 5-7 new content ideas using the SAME viral structure. Each idea must be fresh and original.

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
                ideas = buildFallbackIdeas(hookText, niche, locale)
            }
        } else {
            ideas = buildFallbackIdeas(hookText, niche, locale)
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

function buildFallbackIdeas(hookText: string, niche: string, locale: string): ContentIdea[] {
    const isEs = locale === 'es'
    return [
        {
            title: isEs ? `La verdad que nadie te dice sobre ${niche}` : `The truth nobody tells you about ${niche}`,
            hook: isEs ? `Todo el mundo habla de ${niche}, pero nadie te dice esto...` : `Everyone talks about ${niche}, but nobody tells you this...`,
            script_outline: isEs
                ? ['Hook de curiosidad', 'El problema real', 'La verdad oculta', 'Cómo aplicarlo', 'CTA']
                : ['Curiosity hook', 'The real problem', 'The hidden truth', 'How to apply it', 'CTA'],
            content_angle: isEs ? 'Revelación contraria a la creencia popular' : 'Counter-narrative to popular belief',
        },
        {
            title: isEs ? `3 errores que te frenan en ${niche}` : `3 mistakes holding you back in ${niche}`,
            hook: isEs ? `Cometí estos 3 errores en ${niche} antes de aprender...` : `I made these 3 mistakes in ${niche} before I learned...`,
            script_outline: isEs
                ? ['Hook personal', 'Error #1', 'Error #2', 'Error #3', 'La solución', 'CTA']
                : ['Personal hook', 'Mistake #1', 'Mistake #2', 'Mistake #3', 'The fix', 'CTA'],
            content_angle: isEs ? 'Aprendizaje por error personal' : 'Learning through personal mistakes',
        },
        {
            title: isEs ? `Cómo cambié mi enfoque en ${niche} en 30 días` : `How I changed my approach to ${niche} in 30 days`,
            hook: isEs ? `Hace 30 días decidí cambiar completamente mi enfoque en ${niche}...` : `30 days ago I decided to completely change my approach to ${niche}...`,
            script_outline: isEs
                ? ['Hook de transformación', 'El problema inicial', 'El cambio clave', 'Resultados', 'Próximos pasos', 'CTA']
                : ['Transformation hook', 'The initial problem', 'The key change', 'Results', 'Next steps', 'CTA'],
            content_angle: isEs ? 'Historia de transformación personal' : 'Personal transformation story',
        },
    ]
}
