import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import OpenAI from 'openai'
import { authOptions } from '@/lib/auth'
import { viralLibraryDB } from '@/lib/data/viral-library-db'
import { getCreditCost } from '@/lib/credits/config'
import { checkAndDeductCredits, refundCredits } from '@/lib/credits/service'

const TOOL_SLUG = 'viral-library-ideas'
const MODEL = 'gpt-4o-mini'

export async function POST(req: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
        return NextResponse.json({ error: 'auth_required' }, { status: 401 })
    }

    const body = await req.json().catch(() => null)
    const { postId, userNiche } = (body ?? {}) as { postId?: unknown; userNiche?: unknown }

    if (typeof postId !== 'string' || typeof userNiche !== 'string' || !userNiche.trim() || userNiche.length > 200) {
        return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
    }

    const post = viralLibraryDB.find(v => v.id === postId)
    if (!post) {
        return NextResponse.json({ error: 'Post not found' }, { status: 404 })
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
        const prompt = `You are a viral content strategist. Based on this viral post, generate content ideas adapted for a creator in the "${userNiche}" niche.

VIRAL POST DETAILS:
Platform: ${post.platform}
Hook: "${post.hookText}"
Hook type: ${post.hookType}
Format: ${post.format}
Content structure: ${post.contentStructure}
Why it worked: ${post.whyItWorked}
Pattern tags: ${post.patternTags.join(', ')}

Generate:
1. Five (5) strong hook variations adapted for the "${userNiche}" niche using the same hook type (${post.hookType})
2. Three (3) complete video ideas inspired by this format for the "${userNiche}" niche
3. One (1) adapted 60-second script outline for the "${userNiche}" niche using the same content structure

Return a JSON object with exactly these keys: hooks (array of 5 strings), videoIdeas (array of 3 strings), adaptedScript (string)`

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
                adaptedScript: result.adaptedScript ?? '',
            },
            { headers: { 'X-Credits-Remaining': String(remaining) } }
        )
    } catch (err) {
        console.error('[viral-library/generate-ideas] Generation failed for user', userId, err)
        await refundCredits(userId, cost).catch((refundErr: unknown) =>
            console.error('[Refund] Credit refund failed for user', userId, refundErr)
        )
        return NextResponse.json({ error: 'generation_failed' }, { status: 502 })
    }
}
