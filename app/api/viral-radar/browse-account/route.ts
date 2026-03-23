import { NextRequest, NextResponse } from 'next/server'
import { fetchAccount, fetchAccountVideos } from '@/lib/social'
import { analyzeAccountVideos } from '@/lib/viral-analysis'

/**
 * POST /api/viral-radar/browse-account
 *
 * Body: { username, platform, limit? }
 *
 * Lightweight endpoint — no auth required, no credit cost.
 * Returns all posts with viral scoring. Demo data when no providers configured.
 * Deep AI analysis (hook + script + ideas) is done separately via analyze-video.
 */
export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => null)
        if (!body?.username || !body?.platform) {
            return NextResponse.json({ error: 'Missing username or platform' }, { status: 400 })
        }

        const { username, platform, limit = 30 } = body as {
            username: string
            platform: 'youtube' | 'tiktok' | 'instagram'
            limit?: number
        }

        if (!['youtube', 'tiktok', 'instagram'].includes(platform)) {
            return NextResponse.json({ error: 'Invalid platform' }, { status: 400 })
        }

        const safeLimit = Math.min(Math.max(limit, 1), 50)
        const clean = username.replace(/^@/, '').toLowerCase().trim()

        const [account, posts] = await Promise.all([
            fetchAccount(platform, clean).catch(() => null),
            fetchAccountVideos(platform, clean, safeLimit),
        ])

        const analysis = analyzeAccountVideos(clean, posts)

        const accountData = account ?? {
            platform,
            username: clean,
            display_name: `@${clean}`,
            thumbnail: '',
            profile_url: `https://${platform === 'youtube' ? 'youtube.com/@' : platform + '.com/@'}${clean}`,
            is_demo: analysis.is_demo,
        }

        return NextResponse.json({
            account: accountData,
            all_posts: analysis.all_posts,
            viral_candidates: analysis.viral_candidates,
            baseline: analysis.baseline,
            is_demo: analysis.is_demo,
            total: analysis.all_posts.length,
        })
    } catch (err) {
        console.error('[browse-account]', err)
        return NextResponse.json({ error: 'Failed to load account data' }, { status: 500 })
    }
}
