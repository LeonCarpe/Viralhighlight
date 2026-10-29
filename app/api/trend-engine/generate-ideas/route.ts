import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import OpenAI from 'openai'
import { authOptions } from '@/lib/auth'
import { getTrendReport } from '@/lib/trend-engine/demo-data'
import { getCreditCost } from '@/lib/credits/config'
import { checkAndDeductCredits, refundCredits } from '@/lib/credits/service'

const TOOL_SLUG = 'trend-ideas'
const MODEL = 'gpt-4o-mini'

export async function POST(req: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
        return NextResponse.json({ error: 'auth_required' }, { status: 401 })
    }

    const body = await req.json().catch(() => null)
    const { trendId, trendType, userNiche } = (body ?? {}) as {
        trendId?: string
        trendType?: 'hook' | 'format' | 'topic' | 'combined'
        userNiche?: string
    }

    if (!trendId || !trendType || typeof userNiche !== 'string' || !userNiche.trim() || userNiche.length > 200) {
        return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
    }

    const report = getTrendReport()

    // Locate the referenced trend
    let trendName = ''
    let trendDescription = ''
    let hookExamples: string[] = []
    let formats: string[] = []

    if (trendType === 'hook') {
        const t = report.hookTrends.find(h => h.id === trendId)
        if (!t) return NextResponse.json({ error: 'Trend not found' }, { status: 404 })
        trendName = t.template
        trendDescription = t.description
        hookExamples = t.examples
        formats = []
    } else if (trendType === 'format') {
        const t = report.formatTrends.find(f => f.id === trendId)
        if (!t) return NextResponse.json({ error: 'Trend not found' }, { status: 404 })
        trendName = t.name
        trendDescription = t.description
        hookExamples = t.exampleHooks
        formats = [t.name]
    } else if (trendType === 'topic') {
        const t = report.topicTrends.find(tp => tp.id === trendId)
        if (!t) return NextResponse.json({ error: 'Trend not found' }, { status: 404 })
        trendName = t.topic
        trendDescription = t.description
        hookExamples = t.exampleHooks
        formats = []
    } else {
        const t = report.overallTrends.find(o => o.id === trendId)
        if (!t) return NextResponse.json({ error: 'Trend not found' }, { status: 404 })
        trendName = t.name
        trendDescription = t.description
        hookExamples = t.topHooks
        formats = t.topFormats
    }

    if (!process.env.OPENAI_API_KEY) {
        return NextResponse.json({ error: 'ai_unavailable' }, { status: 503 })
    }

    const userId = session.user.id
    const cost = getCreditCost(TOOL_SLUG)
    const { ok, remaining } = await checkAndDeductCredits(userId, cost, TOOL_SLUG, MODEL)
    if (!ok) {
        return NextResponse.json({ error: 'insufficient_credits', remaining }, { status: 429 })
    }

    try {
        const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
        const prompt = `You are a viral content strategist. Based on this detected social media trend, generate content ideas for a creator in the "${userNiche}" niche.

TREND: "${trendName}"
DESCRIPTION: ${trendDescription}
EXAMPLE HOOKS FROM THIS TREND: ${hookExamples.slice(0, 3).join(' | ')}
${formats.length ? `FORMATS: ${formats.join(', ')}` : ''}

Generate:
1. Five (5) new hook variations using this trend pattern, adapted for "${userNiche}"
2. Three (3) video ideas using the trend's format for "${userNiche}"
3. One (1) 60-second script outline for "${userNiche}" using this trend's structure

Return a JSON object with keys: hooks (array of 5 strings), videoIdeas (array of 3 strings), scriptOutline (string)`

        const response = await openai.chat.completions.create({
            model: MODEL,
            response_format: { type: 'json_object' },
            messages: [{ role: 'user', content: prompt }],
            max_tokens: 1500,
        })

        const result = JSON.parse(response.choices[0].message.content ?? '{}')
        return NextResponse.json(
            {
                hooks: result.hooks ?? [],
                videoIdeas: result.videoIdeas ?? [],
                scriptOutline: result.scriptOutline ?? '',
            },
            { headers: { 'X-Credits-Remaining': String(remaining) } }
        )
    } catch (err) {
        console.error('[trend-engine/generate-ideas] Generation failed for user', userId, err)
        await refundCredits(userId, cost).catch((refundErr: unknown) =>
            console.error('[Refund] Credit refund failed for user', userId, refundErr)
        )
        return NextResponse.json({ error: 'generation_failed' }, { status: 502 })
    }
}
