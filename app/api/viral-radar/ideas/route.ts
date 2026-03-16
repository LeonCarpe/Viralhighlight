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
 *     locale?: 'en' | 'es'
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

        const credit = await checkAndDeductCredits(session.user.id, 1, 'idea-generation', '')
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

        const lang = locale === 'es' ? 'Spanish' : 'English'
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
                ideas = buildFallback(hookText, niche, platform, locale)
            }
        } else {
            ideas = buildFallback(hookText, niche, platform, locale)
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

function buildFallback(hookText: string, niche: string, platform: string, locale: string): ContentIdea[] {
    const es = locale === 'es'
    return [
        {
            title: es ? `La verdad que nadie dice sobre ${niche}` : `The truth nobody tells you about ${niche}`,
            hook: es
                ? `Todo el mundo habla de ${niche}, pero nadie te dice esto...`
                : `Everyone's talking about ${niche}, but nobody tells you this...`,
            script_outline: es
                ? ['Hook de curiosidad', 'El problema real', 'La revelación', 'Ejemplo práctico', 'CTA']
                : ['Curiosity hook', 'The real problem', 'The reveal', 'Practical example', 'CTA'],
            content_angle: es ? 'Contranarración a la creencia popular' : 'Counter-narrative to popular belief',
        },
        {
            title: es ? `3 errores que frenan tu ${niche}` : `3 mistakes killing your ${niche} growth`,
            hook: es
                ? `Cometí estos 3 errores en ${niche} antes de entender cómo funciona de verdad.`
                : `I made these 3 ${niche} mistakes before I understood how it actually works.`,
            script_outline: es
                ? ['Hook personal', 'Error #1', 'Error #2', 'Error #3', 'La solución', 'CTA']
                : ['Personal hook', 'Mistake #1', 'Mistake #2', 'Mistake #3', 'The fix', 'CTA'],
            content_angle: es ? 'Aprendizaje por errores propios' : 'Learning through personal failures',
        },
        {
            title: es ? `Cómo transformé mi ${niche} en 30 días` : `How I transformed my ${niche} in 30 days`,
            hook: es
                ? `Hace 30 días decidí cambiar completamente mi enfoque en ${niche}. Esto fue lo que aprendí.`
                : `30 days ago I completely changed my ${niche} approach. Here's what I learned.`,
            script_outline: es
                ? ['Hook de transformación', 'Estado inicial', 'El cambio clave', 'Resultados', 'Tus próximos pasos', 'CTA']
                : ['Transformation hook', 'Starting point', 'The key shift', 'Results', 'Your next steps', 'CTA'],
            content_angle: es ? 'Historia de transformación personal' : 'Personal transformation story',
        },
        {
            title: es ? `Lo que los expertos de ${niche} no comparten` : `What ${niche} experts don't share publicly`,
            hook: es
                ? `Después de estudiar a los mejores en ${niche}, encontré el patrón que todos ocultan.`
                : `After studying the top ${niche} creators, I found the pattern they all hide.`,
            script_outline: es
                ? ['Hook de secreto', 'El patrón oculto', 'Por qué no lo comparten', 'Cómo aplicarlo', 'CTA']
                : ['Secret hook', 'The hidden pattern', 'Why they hide it', 'How to apply it', 'CTA'],
            content_angle: es ? 'Información privilegiada' : 'Insider knowledge reveal',
        },
        {
            title: es ? `El método de ${niche} que nadie usa` : `The ${niche} method nobody uses`,
            hook: es
                ? `Hay una estrategia en ${niche} que funciona increíblemente bien y casi nadie la conoce.`
                : `There's a ${niche} strategy that works incredibly well and almost nobody knows about it.`,
            script_outline: es
                ? ['Hook de rareza', 'El método', 'Por qué funciona', 'Demostración', 'CTA']
                : ['Rarity hook', 'The method', 'Why it works', 'Demonstration', 'CTA'],
            content_angle: es ? 'Estrategia no convencional' : 'Unconventional strategy',
        },
    ]
}
