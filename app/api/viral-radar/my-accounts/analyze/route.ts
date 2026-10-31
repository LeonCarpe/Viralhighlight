import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { sql } from '@/lib/db'
import { viralLibraryDB } from '@/lib/data/viral-library-db'
import { checkAndDeductCredits } from '@/lib/credits/service'
import { InferenceClient } from '@huggingface/inference'
import { getModelForPlan } from '@/lib/ai/generate'
import { LOCALE_ENGLISH_NAMES, LOCALE_TAGS, toLocale } from '@/lib/i18n/locales'
import { getServerTranslator } from '@/lib/i18n/messages'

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
    const lang = toLocale(locale)
    const numberTag = LOCALE_TAGS[lang]

    const prompt = `Write every text value in ${LOCALE_ENGLISH_NAMES[lang]}. Analyze the performance of this ${account.platform} account and generate a diagnosis with concrete actions.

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
        const t = await getServerTranslator(lang, 'viral_radar.account_fallback')
        const niche = account.niche || null
        return NextResponse.json({
            analysis: {
                diagnosis: t('diagnosis', {
                    er: userER.toFixed(1),
                    position: erDiff >= 0 ? 'above' : 'below',
                    benchmark: avgViralER,
                    followers: userFollowers.toLocaleString(numberTag),
                }),
                strengths: [t('strength_1'), t('strength_2')],
                gaps: [t('gap_1'), t('gap_2')],
                actions: [
                    t('action_1', { hookType: topHookTypes[0] ?? '', benchmark: avgViralER }),
                    t('action_2', { format: topFormats[0] ?? '' }),
                    t('action_3', { creator: topCreators[0] ?? '' }),
                ],
                hookRecommendations: [
                    t('hook_1', { niche: niche ?? t('default_niche') }),
                    t('hook_2', { niche: niche ?? t('default_topic') }),
                ],
            },
            benchmarkER: avgViralER,
            modelUsed: model,
        })
    }
}
