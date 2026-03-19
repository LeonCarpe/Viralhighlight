import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { checkAndDeductCredits } from '@/lib/credits/service'
import { InferenceClient } from '@huggingface/inference'
import { getModelForPlan } from '@/lib/ai/generate'

const hf = new InferenceClient(process.env.HUGGINGFACE_API_KEY)

export async function POST(req: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json().catch(() => null)
    const {
        hookText = '',
        contentStructure = '',
        whyItWorked = '',
        callToAction = '',
        retentionDrivers = '',
        userNiche = '',
        userContext = '',
        locale = 'en',
    } = body ?? {}

    if (!hookText || !userNiche) {
        return NextResponse.json({ error: 'hookText and userNiche are required' }, { status: 400 })
    }

    const credit = await checkAndDeductCredits(session.user.id, 20, 'generate-script', '')
    if (!credit.ok) {
        return NextResponse.json({ error: 'Insufficient credits', creditsRemaining: credit.remaining }, { status: 402 })
    }

    const plan = (session.user as { plan?: string }).plan ?? 'free'
    const model = getModelForPlan(plan)
    const isSpanish = locale === 'es'

    const prompt = isSpanish
        ? `Eres un experto en creación de contenido viral. Analiza este video viral y crea un guión completamente nuevo adaptado al nicho "${userNiche}".

VIDEO VIRAL ORIGINAL:
- Hook/Gancho: ${hookText}
- Estructura de contenido: ${contentStructure}
- Por qué funcionó: ${whyItWorked}
- Conductores de retención: ${retentionDrivers}
- Call to action: ${callToAction}
${userContext ? `\nContexto adicional del creador: ${userContext}` : ''}

Genera un guión nuevo adaptado al nicho "${userNiche}" en este formato JSON exacto:
{
  "hook": "El gancho/primera frase (0-3 segundos) adaptado al nicho",
  "setup": "Configuración y contexto (3-15 segundos)",
  "development": "Desarrollo del contenido principal (15-45 segundos)",
  "conclusion": "Cierre impactante (45-55 segundos)",
  "cta": "Call to action final",
  "adaptationTips": ["tip 1 específico para este nicho", "tip 2", "tip 3"]
}
Responde SOLO con el JSON.`
        : `You are a viral content creation expert. Analyze this viral video and create a brand new script adapted to the "${userNiche}" niche.

ORIGINAL VIRAL VIDEO:
- Hook: ${hookText}
- Content structure: ${contentStructure}
- Why it worked: ${whyItWorked}
- Retention drivers: ${retentionDrivers}
- Call to action: ${callToAction}
${userContext ? `\nAdditional creator context: ${userContext}` : ''}

Generate a new script adapted to the "${userNiche}" niche in this exact JSON format:
{
  "hook": "The hook/opening line (0-3 seconds) adapted to the niche",
  "setup": "Setup and context (3-15 seconds)",
  "development": "Main content development (15-45 seconds)",
  "conclusion": "Impactful closing (45-55 seconds)",
  "cta": "Final call to action",
  "adaptationTips": ["tip 1 specific to this niche", "tip 2", "tip 3"]
}
Respond ONLY with JSON.`

    try {
        const completion = await hf.chatCompletion({
            model,
            messages: [
                { role: 'system', content: 'You are a viral content scriptwriter. Return only valid JSON.' },
                { role: 'user', content: prompt },
            ],
            temperature: 0.75,
            max_tokens: 800,
        })

        const raw = completion.choices[0]?.message?.content ?? ''
        const jsonMatch = raw.match(/\{[\s\S]*\}/)
        const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : null

        if (!parsed) throw new Error('Invalid JSON from model')

        return NextResponse.json({ script: parsed, modelUsed: model })
    } catch (err) {
        console.error('[generate-script]', err)
        // Fallback script
        return NextResponse.json({
            script: {
                hook: isSpanish
                    ? `¿Sabías que en ${userNiche} nadie habla de esto?`
                    : `Did you know nobody in ${userNiche} talks about this?`,
                setup: isSpanish
                    ? `Llevo [X tiempo] en ${userNiche} y descubrí algo que cambió todo.`
                    : `I've been in ${userNiche} for [X time] and discovered something that changed everything.`,
                development: isSpanish
                    ? `[Adapta el punto principal de "${contentStructure}" a tu experiencia en ${userNiche}]`
                    : `[Adapt the main point from "${contentStructure}" to your experience in ${userNiche}]`,
                conclusion: isSpanish
                    ? `Si aplicas esto en ${userNiche}, los resultados te sorprenderán.`
                    : `If you apply this in ${userNiche}, the results will surprise you.`,
                cta: callToAction || (isSpanish ? '¿Te ha pasado algo similar? Cuéntame en comentarios.' : 'Has this happened to you? Tell me in the comments.'),
                adaptationTips: isSpanish
                    ? [
                        `Usa el gancho original pero cambia el contexto a ${userNiche}`,
                        'Añade datos o cifras específicas de tu nicho para aumentar credibilidad',
                        'Mantén el formato de estructura original — es la clave del éxito viral',
                    ]
                    : [
                        `Use the original hook but change the context to ${userNiche}`,
                        'Add specific data or numbers from your niche to increase credibility',
                        'Keep the original structure format — it\'s the key to viral success',
                    ],
            },
            modelUsed: model,
        })
    }
}
