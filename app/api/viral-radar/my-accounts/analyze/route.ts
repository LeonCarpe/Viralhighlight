import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { sql } from '@/lib/db'
import { viralLibraryDB } from '@/lib/data/viral-library-db'
import { checkAndDeductCredits } from '@/lib/credits/service'
import { InferenceClient } from '@huggingface/inference'
import { getModelForPlan } from '@/lib/ai/generate'

const hf = new InferenceClient(process.env.HUGGINGFACE_API_KEY)

export async function POST(req: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json().catch(() => null)
    const accountId: string = body?.accountId ?? ''
    const locale: string = body?.locale ?? 'en'

    if (!accountId) return NextResponse.json({ error: 'accountId required' }, { status: 400 })

    // Load account data
    const rows = await sql`
        SELECT * FROM user_own_accounts
        WHERE id = ${accountId} AND user_id = ${session.user.id}
    `
    if (!rows.length) return NextResponse.json({ error: 'Account not found' }, { status: 404 })

    const account = rows[0]

    const credit = await checkAndDeductCredits(session.user.id, 16, 'account-analyze', '')
    if (!credit.ok) {
        return NextResponse.json({ error: 'Insufficient credits', creditsRemaining: credit.remaining }, { status: 402 })
    }

    // Gather benchmark data from viralLibraryDB for same niche
    const nicheData = viralLibraryDB.filter(v =>
        account.niche && (
            v.niche.toLowerCase().includes(account.niche.toLowerCase()) ||
            account.niche.toLowerCase().includes(v.niche.toLowerCase())
        )
    )

    const benchmarkSample = nicheData.slice(0, 20)
    const avgViralER = benchmarkSample.length
        ? Math.round(benchmarkSample.reduce((s, v) => s + v.engagementRate, 0) / benchmarkSample.length * 10) / 10
        : 0
    const topHookTypes = Array.from(new Set(benchmarkSample.map(v => v.hookType))).slice(0, 3)
    const topFormats = Array.from(new Set(benchmarkSample.map(v => v.format))).slice(0, 3)
    const topCreators = Array.from(new Set(benchmarkSample.map(v => v.creatorUsername))).slice(0, 3)

    const userER = Number(account.avg_engagement_rate) * 100
    const userViews = Number(account.avg_views)
    const userFollowers = Number(account.follower_count)

    const plan = (session.user as { plan?: string }).plan ?? 'free'
    const model = getModelForPlan(plan)
    const isSpanish = locale === 'es'

    const prompt = isSpanish
        ? `Analiza el rendimiento de esta cuenta de ${account.platform} y genera un diagnóstico con acciones concretas.

DATOS DE LA CUENTA:
- Plataforma: ${account.platform}
- Handle: @${account.handle}
- Nicho: ${account.niche || 'general'}
- Seguidores: ${userFollowers.toLocaleString()}
- Vistas promedio: ${userViews.toLocaleString()}
- Engagement rate promedio: ${userER.toFixed(2)}%

BENCHMARK DEL NICHO (cuentas virales):
- Engagement rate promedio viral: ${avgViralER}%
- Tipos de hook más usados por virales: ${topHookTypes.join(', ')}
- Formatos que más funcionan: ${topFormats.join(', ')}
- Creadores virales de referencia: ${topCreators.join(', ')}

Genera un análisis en este formato JSON exacto:
{
  "diagnosis": "2-3 frases sobre el estado actual de la cuenta comparado con los virales del nicho",
  "strengths": ["fortaleza 1", "fortaleza 2"],
  "gaps": ["área de mejora 1", "área de mejora 2"],
  "actions": ["acción concreta y específica 1", "acción concreta y específica 2", "acción concreta y específica 3"],
  "hookRecommendations": ["hook específico para probar 1", "hook específico para probar 2"]
}
Responde SOLO con el JSON.`
        : `Analyze the performance of this ${account.platform} account and generate a diagnosis with concrete actions.

ACCOUNT DATA:
- Platform: ${account.platform}
- Handle: @${account.handle}
- Niche: ${account.niche || 'general'}
- Followers: ${userFollowers.toLocaleString()}
- Average views: ${userViews.toLocaleString()}
- Average engagement rate: ${userER.toFixed(2)}%

NICHE BENCHMARK (viral accounts):
- Average viral engagement rate: ${avgViralER}%
- Most used hook types by viral accounts: ${topHookTypes.join(', ')}
- Top performing formats: ${topFormats.join(', ')}
- Viral reference creators: ${topCreators.join(', ')}

Generate an analysis in this exact JSON format:
{
  "diagnosis": "2-3 sentences about the current state of the account compared to niche viral accounts",
  "strengths": ["strength 1", "strength 2"],
  "gaps": ["improvement area 1", "improvement area 2"],
  "actions": ["concrete specific action 1", "concrete specific action 2", "concrete specific action 3"],
  "hookRecommendations": ["specific hook to try 1", "specific hook to try 2"]
}
Respond ONLY with JSON.`

    try {
        const completion = await hf.chatCompletion({
            model,
            messages: [
                { role: 'system', content: 'You are a social media growth analyst. Return only valid JSON.' },
                { role: 'user', content: prompt },
            ],
            temperature: 0.7,
            max_tokens: 700,
        })

        const raw = completion.choices[0]?.message?.content ?? ''
        const jsonMatch = raw.match(/\{[\s\S]*\}/)
        const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : null

        if (!parsed) throw new Error('Invalid JSON from model')

        return NextResponse.json({ analysis: parsed, benchmarkER: avgViralER, modelUsed: model })
    } catch (err) {
        console.error('[my-accounts/analyze]', err)
        const erDiff = userER - avgViralER
        return NextResponse.json({
            analysis: {
                diagnosis: isSpanish
                    ? `Tu cuenta tiene un engagement rate de ${userER.toFixed(1)}%, ${erDiff >= 0 ? 'por encima' : 'por debajo'} del benchmark viral del nicho (${avgViralER}%). Con ${userFollowers.toLocaleString()} seguidores, hay margen de crecimiento.`
                    : `Your account has a ${userER.toFixed(1)}% engagement rate, ${erDiff >= 0 ? 'above' : 'below'} the niche viral benchmark (${avgViralER}%). With ${userFollowers.toLocaleString()} followers, there is room for growth.`,
                strengths: isSpanish
                    ? ['Presencia activa en la plataforma', 'Nicho definido con datos de benchmark disponibles']
                    : ['Active presence on the platform', 'Defined niche with available benchmark data'],
                gaps: isSpanish
                    ? ['Optimizar tipo de hooks usados', 'Probar formatos de alta viralidad del nicho']
                    : ['Optimize hook types used', 'Test high-virality formats from the niche'],
                actions: isSpanish
                    ? [
                        `Prueba hooks de tipo "${topHookTypes[0]}" — dominan el nicho con ${avgViralER}%+ ER`,
                        `Cambia al formato "${topFormats[0]}" en tu próximo video`,
                        `Estudia el contenido de ${topCreators[0]} para identificar patrones replicables`,
                    ]
                    : [
                        `Try "${topHookTypes[0]}" hook types — they dominate the niche with ${avgViralER}%+ ER`,
                        `Switch to "${topFormats[0]}" format in your next video`,
                        `Study ${topCreators[0]}'s content to identify replicable patterns`,
                    ],
                hookRecommendations: isSpanish
                    ? [
                        `"Nadie en ${account.niche || 'tu nicho'} habla de esto..."`,
                        `"El error que el 90% comete en ${account.niche || 'esto'}..."`,
                    ]
                    : [
                        `"Nobody in ${account.niche || 'your niche'} talks about this..."`,
                        `"The mistake 90% make in ${account.niche || 'this'}..."`,
                    ],
            },
            benchmarkER: avgViralER,
            modelUsed: model,
        })
    }
}
