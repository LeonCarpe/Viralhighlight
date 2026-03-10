import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { getTrendReport } from '@/lib/trend-engine/demo-data'

export async function POST(req: NextRequest) {
    const body = await req.json()
    const { trendId, trendType, userNiche } = body as {
        trendId: string
        trendType: 'hook' | 'format' | 'topic' | 'combined'
        userNiche: string
    }

    if (!trendId || !trendType || !userNiche || userNiche.length > 200) {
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
        return NextResponse.json(getDemoIdeas(trendName, userNiche, hookExamples))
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
            model: 'gpt-4o-mini',
            response_format: { type: 'json_object' },
            messages: [{ role: 'user', content: prompt }],
            max_tokens: 1500,
        })

        const result = JSON.parse(response.choices[0].message.content ?? '{}')
        return NextResponse.json({
            hooks: result.hooks ?? [],
            videoIdeas: result.videoIdeas ?? [],
            scriptOutline: result.scriptOutline ?? '',
        })
    } catch {
        return NextResponse.json(getDemoIdeas(trendName, userNiche, hookExamples))
    }
}

function getDemoIdeas(trendName: string, niche: string, hookExamples: string[]) {
    const baseHook = hookExamples[0] ?? 'Nobody talks about this...'
    return {
        hooks: [
            `Nobody talks about the real reason your ${niche} content isn't growing.`,
            `Stop doing this one thing in ${niche} — it's holding you back.`,
            `I went 30 days applying this ${niche} trend. Here's what happened.`,
            `The ${niche} strategy everyone's using but nobody explains properly.`,
            `3 ${niche} content formats that are blowing up right now.`,
        ],
        videoIdeas: [
            `"${trendName} applied to ${niche}" — Document your experiment using this exact trend format for 7 days`,
            `"The ${niche} version of '${baseHook.substring(0, 40)}...'" — Adapt the top-performing hook directly for your audience`,
            `"Why ${niche} creators who use this format get 3x more saves" — Educational breakdown of the trend with your own analysis`,
        ],
        scriptOutline: `Hook (0-4s): "Nobody talks about what's actually driving ${niche} growth right now."\n\nAgitation (4-15s): Paint the frustration — your audience is creating content using outdated formats while this trend is quietly dominating.\n\nRevelation (15-38s): Walk through the "${trendName}" pattern with 2-3 specific examples from your ${niche} niche.\n\nProof (38-50s): Show engagement numbers or results from creators already using this format.\n\nCTA (50-60s): "Save this — this trend won't stay early-stage for long. Follow for weekly trend breakdowns."`,
    }
}
