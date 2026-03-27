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
        fullContent = '',
        contentStructure = '',
        whyItWorked = '',
        callToAction = '',
        retentionDrivers = '',
        userNiche = '',
        userContext = '',
        locale = 'en',
    } = body ?? {}

    // Use full content as primary reference; fall back to hook if unavailable
    const videoScript = fullContent?.trim() ? fullContent.slice(0, 700) : hookText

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
        ? `Eres un experto en creación de contenido viral. Analiza este vídeo viral y crea un guión completamente nuevo adaptado al nicho "${userNiche}".

GUIÓN / CONTENIDO COMPLETO DEL VÍDEO ORIGINAL:
"${videoScript}"

Estructura detectada: ${contentStructure || 'no especificada'}
Por qué funcionó: ${whyItWorked || 'gancho potente y entrega de valor'}
${callToAction ? `Call to action original: ${callToAction}` : ''}
${userContext ? `Contexto del creador: ${userContext}` : ''}

Basándote en el guión real del vídeo (no solo el gancho), crea un nuevo guión adaptado al nicho "${userNiche}" que replique la misma estructura y mecánicas de engagement:
{
  "hook": "Primera frase impactante (0-3s) adaptada a ${userNiche}, inspirada en la apertura del vídeo original",
  "setup": "Configuración y contexto (3-15s) adaptado al nicho",
  "development": "Desarrollo del contenido principal (15-45s) — adapta los puntos clave del vídeo original a ${userNiche}",
  "conclusion": "Cierre impactante (45-55s) que refleje el tono del original",
  "cta": "Call to action final",
  "adaptationTips": ["tip concreto 1 basado en el vídeo original", "tip 2", "tip 3"]
}
Responde SOLO con el JSON.`
        : `You are a viral content creation expert. Analyze this viral video and create a brand new script adapted to the "${userNiche}" niche.

FULL VIDEO SCRIPT / CONTENT:
"${videoScript}"

Detected structure: ${contentStructure || 'not specified'}
Why it worked: ${whyItWorked || 'strong hook and value delivery'}
${callToAction ? `Original call to action: ${callToAction}` : ''}
${userContext ? `Creator context: ${userContext}` : ''}

Based on the FULL video script (not just the hook), create a new script adapted to the "${userNiche}" niche that replicates the same structure and engagement mechanics:
{
  "hook": "Impactful opening (0-3s) adapted to ${userNiche}, inspired by the original video's opening",
  "setup": "Setup and context (3-15s) adapted to the niche",
  "development": "Main content development (15-45s) — adapt the key points of the original video to ${userNiche}",
  "conclusion": "Impactful closing (45-55s) that mirrors the original's tone",
  "cta": "Final call to action",
  "adaptationTips": ["concrete tip 1 based on the original video", "tip 2", "tip 3"]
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
                    ? `[Adapta el contenido del vídeo original: "${videoScript.slice(0, 80)}..." a tu experiencia en ${userNiche}]`
                    : `[Adapt the original video's content: "${videoScript.slice(0, 80)}..." to your experience in ${userNiche}]`,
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
