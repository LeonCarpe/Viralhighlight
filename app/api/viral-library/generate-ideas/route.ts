import { NextRequest, NextResponse } from 'next/server'
import { viralLibraryDB } from '@/lib/data/viral-library-db'
import OpenAI from 'openai'

export async function POST(req: NextRequest) {
    const body = await req.json()
    const { postId, userNiche } = body as { postId: string; userNiche: string }

    if (!postId || !userNiche || userNiche.length > 200) {
        return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
    }

    const post = viralLibraryDB.find(v => v.id === postId)
    if (!post) {
        return NextResponse.json({ error: 'Post not found' }, { status: 404 })
    }

    if (!process.env.OPENAI_API_KEY) {
        return NextResponse.json(getDemoIdeas(post.hookText, userNiche))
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
            model: 'gpt-4o-mini',
            response_format: { type: 'json_object' },
            messages: [{ role: 'user', content: prompt }],
            max_tokens: 1500,
        })

        const result = JSON.parse(response.choices[0].message.content ?? '{}')
        return NextResponse.json({
            hooks: result.hooks ?? [],
            videoIdeas: result.videoIdeas ?? [],
            adaptedScript: result.adaptedScript ?? '',
        })
    } catch {
        return NextResponse.json(getDemoIdeas(post.hookText, userNiche))
    }
}

function getDemoIdeas(originalHook: string, niche: string) {
    return {
        hooks: [
            `This is exactly why your ${niche} journey isn't working (and what to do instead).`,
            `Stop doing this one thing in ${niche}. It's costing you everything.`,
            `I spent 3 years figuring out ${niche}. Here's what actually works.`,
            `Nobody talks about the real reason people fail at ${niche}.`,
            `The ${niche} strategy that took me from 0 to results in 30 days.`,
        ],
        videoIdeas: [
            `"The 5 ${niche} mistakes beginners make (and how to avoid them)" — Listicle format with your own story`,
            `"30-day ${niche} challenge results" — Document a real challenge with weekly updates`,
            `"What I wish I knew before starting ${niche}" — Confession-style educational video`,
        ],
        adaptedScript: `Hook (0-4s): "${originalHook.replace(/[^a-zA-Z\s]/g, '').substring(0, 50)}..." adapted for ${niche}.\n\nAgitation (4-15s): Paint the pain point your audience faces in ${niche}.\n\nSolution (15-40s): Reveal your unique framework or approach that solves the problem.\n\nProof (40-52s): Quick result or example showing it works.\n\nCTA (52-60s): "Follow for more ${niche} tips — save this for later."`,
    }
}
