import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { viralLibraryDB } from '@/lib/data/viral-library-db'
import { checkAndDeductCredits } from '@/lib/credits/service'
import { InferenceClient } from '@huggingface/inference'
import { getModelForPlan } from '@/lib/ai/generate'

const hf = new InferenceClient(process.env.HUGGINGFACE_API_KEY)

export async function POST(req: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json().catch(() => null)
    const niche: string = body?.niche ?? ''
    const locale: string = body?.locale ?? 'en'

    if (!niche) return NextResponse.json({ error: 'niche required' }, { status: 400 })

    // Check credits
    const credit = await checkAndDeductCredits(session.user.id, 16, 'niche-insight', '')
    if (!credit.ok) {
        return NextResponse.json({ error: 'Insufficient credits', creditsRemaining: credit.remaining }, { status: 402 })
    }

    // Gather niche data from viral library
    const filtered = viralLibraryDB.filter(v =>
        v.niche.toLowerCase().includes(niche.toLowerCase()) ||
        niche.toLowerCase().includes(v.niche.toLowerCase())
    )

    const sample = filtered.slice(0, 15)
    const hookTypes = Array.from(new Set(sample.map(v => v.hookType)))
    const formats = Array.from(new Set(sample.map(v => v.format)))
    const avgER = sample.length ? Math.round(sample.reduce((s, v) => s + v.engagementRate, 0) / sample.length * 10) / 10 : 0
    const topCreators = Array.from(new Set(sample.map(v => v.creatorUsername))).slice(0, 3)
    const exampleHooks = sample.slice(0, 3).map(v => `"${v.hookText}"`)

    const isSpanish = locale === 'es'
    const plan = (session.user as { plan?: string }).plan ?? 'free'
    const model = getModelForPlan(plan)

    const prompt = isSpanish
        ? `Analiza los datos de tendencias virales del nicho "${niche}" y genera un informe de inteligencia conciso.

Datos disponibles:
- Tipos de hooks más usados: ${hookTypes.join(', ')}
- Formatos de contenido: ${formats.join(', ')}
- Engagement rate promedio: ${avgER}%
- Creadores más virales: ${topCreators.join(', ')}
- Hooks de ejemplo: ${exampleHooks.join('; ')}

Genera un informe en JSON con este formato exacto:
{
  "summary": "2-3 frases sobre el estado del nicho",
  "topHookTypes": ["tipo1", "tipo2", "tipo3"],
  "bestFormats": ["formato1", "formato2"],
  "keyInsight": "La estrategia más importante para este nicho en 1-2 frases",
  "actionPlan": ["acción concreta 1", "acción concreta 2", "acción concreta 3"]
}
Responde SOLO con el JSON, sin texto adicional.`
        : `Analyze viral trend data for the "${niche}" niche and generate a concise intelligence report.

Available data:
- Most used hook types: ${hookTypes.join(', ')}
- Content formats: ${formats.join(', ')}
- Average engagement rate: ${avgER}%
- Most viral creators: ${topCreators.join(', ')}
- Example hooks: ${exampleHooks.join('; ')}

Generate a report in this exact JSON format:
{
  "summary": "2-3 sentences about the niche state",
  "topHookTypes": ["type1", "type2", "type3"],
  "bestFormats": ["format1", "format2"],
  "keyInsight": "The most important strategy for this niche in 1-2 sentences",
  "actionPlan": ["concrete action 1", "concrete action 2", "concrete action 3"]
}
Respond ONLY with JSON, no extra text.`

    try {
        const completion = await hf.chatCompletion({
            model,
            messages: [
                { role: 'system', content: 'You are a viral content intelligence analyst. Return only valid JSON.' },
                { role: 'user', content: prompt },
            ],
            temperature: 0.7,
            max_tokens: 600,
        })

        const raw = completion.choices[0]?.message?.content ?? ''
        const jsonMatch = raw.match(/\{[\s\S]*\}/)
        const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : null

        if (!parsed) throw new Error('Invalid JSON from model')

        return NextResponse.json({ insight: parsed, niche, modelUsed: model })
    } catch (err) {
        console.error('[discover/insight]', err)
        // Fallback insight
        return NextResponse.json({
            insight: {
                summary: isSpanish
                    ? `El nicho de ${niche} muestra señales activas con ${avgER}% de engagement promedio.`
                    : `The ${niche} niche shows active signals with ${avgER}% average engagement.`,
                topHookTypes: hookTypes.slice(0, 3),
                bestFormats: formats.slice(0, 2),
                keyInsight: isSpanish
                    ? `Enfócate en hooks de tipo "${hookTypes[0]}" para maximizar el alcance.`
                    : `Focus on "${hookTypes[0]}" hook types to maximize reach.`,
                actionPlan: isSpanish
                    ? ['Usa hooks de confesión personal', 'Añade restricción de tiempo o número', 'Termina con pregunta en comentarios']
                    : ['Use personal confession hooks', 'Add time or number constraints', 'End with comment question'],
            },
            niche,
            modelUsed: model,
        })
    }
}
