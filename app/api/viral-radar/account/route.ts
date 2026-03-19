import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { checkAndDeductCredits } from '@/lib/credits/service'
import { getInstagramAccount, getInstagramPosts, hasAnyRealProvider } from '@/lib/social-scraper/instagram'
import { fetchAccount, fetchAccountVideos } from '@/lib/social'
import { analyzeAccountVideos } from '@/lib/viral-analysis'
import { sql } from '@/lib/db'
import type { DataConfidence } from '@/lib/data-validation'

/**
 * POST /api/viral-radar/account
 *
 * General-purpose account analysis endpoint (all platforms).
 * Replaces analyze-account with cleaner URL.
 *
 * Body: { username: string, platform: 'instagram' | 'youtube' | 'tiktok', limit?: number }
 * Cost: 5 credits
 */
export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => null)
        if (!body?.username || !body?.platform) {
            return NextResponse.json({ error: 'Missing username or platform' }, { status: 400 })
        }

        const { username, platform, limit = 30 } = body as {
            username: string
            platform: 'instagram' | 'youtube' | 'tiktok'
            limit?: number
        }

        if (!['youtube', 'tiktok', 'instagram'].includes(platform)) {
            return NextResponse.json({ error: 'Invalid platform' }, { status: 400 })
        }

        const session = await getServerSession(authOptions)
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const userRow = await sql`SELECT plan FROM users WHERE id = ${session.user.id} LIMIT 1`
        const plan = userRow[0]?.plan ?? 'free'

        const credit = await checkAndDeductCredits(session.user.id, 5, 'account-analysis', '')
        if (!credit.ok) {
            return NextResponse.json(
                { error: 'Insufficient credits', creditsRemaining: credit.remaining },
                { status: 402 }
            )
        }

        // Fetch account + posts (Instagram uses RapidAPI when key is set)
        let account, posts
        if (platform === 'instagram') {
            ;[account, posts] = await Promise.all([
                getInstagramAccount(username),
                getInstagramPosts(username, Math.min(limit, 50)),
            ])
        } else {
            ;[account, posts] = await Promise.all([
                fetchAccount(platform, username),
                fetchAccountVideos(platform, username, Math.min(limit, 50)),
            ])
        }

        if (!posts.length) {
            return NextResponse.json(
                { error: 'No posts found. Check the username or try again later.' },
                { status: 404 }
            )
        }

        const analysis = analyzeAccountVideos(username, posts)

        // Derive data confidence from result quality
        let data_confidence: DataConfidence = 'HIGH'
        if (analysis.is_demo) {
            data_confidence = 'LOW'
        } else if (posts.length < 5) {
            data_confidence = 'MEDIUM'
        }

        // Persist viral candidates
        if (!analysis.is_demo) {
            for (const post of analysis.viral_candidates.slice(0, 10)) {
                await sql`
                    INSERT INTO viral_videos (
                        platform, username, video_id, video_url, thumbnail, caption,
                        hashtags, views, likes, comments, shares, saves,
                        viral_score, engagement_rate, posted_at
                    ) VALUES (
                        ${post.platform}, ${username}, ${post.video_id},
                        ${post.video_url}, ${post.thumbnail}, ${post.caption},
                        ${post.hashtags ?? []}, ${post.views}, ${post.likes},
                        ${post.comments}, ${post.shares}, ${post.saves ?? null},
                        ${post.viral_score}, ${post.engagement_rate}, ${post.timestamp}
                    )
                    ON CONFLICT (platform, video_id) DO UPDATE SET
                        views = EXCLUDED.views,
                        viral_score = EXCLUDED.viral_score,
                        engagement_rate = EXCLUDED.engagement_rate
                `.catch(() => {/* non-critical */})
            }
        }

        return NextResponse.json({
            account: account ?? {
                platform, username,
                display_name: username,
                thumbnail: '',
                profile_url: `https://${platform}.com/${username.replace(/^@/, '')}`,
                is_demo: analysis.is_demo,
            },
            baseline: analysis.baseline,
            viral_candidates: analysis.viral_candidates,
            all_posts: analysis.all_posts,
            total: posts.length,
            is_demo: analysis.is_demo,
            has_real_data: platform === 'instagram' ? hasAnyRealProvider() : platform === 'youtube',
            data_confidence,
            creditsRemaining: credit.remaining,
            plan,
        })
    } catch (err) {
        console.error('[/api/viral-radar/account]', err)
        return NextResponse.json({ error: 'Account analysis failed' }, { status: 500 })
    }
}

/**
 * GET /api/viral-radar/account?username=&platform=
 * Returns cached account data without consuming credits.
 */
export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url)
    const username = searchParams.get('username')
    const platform = searchParams.get('platform') ?? 'instagram'

    if (!username) {
        return NextResponse.json({ error: 'Missing username' }, { status: 400 })
    }

    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Return cached viral videos for this account (no credits consumed)
    const rows = await sql`
        SELECT video_id, caption, views, likes, comments, viral_score, engagement_rate, thumbnail, video_url, posted_at
        FROM viral_videos
        WHERE platform = ${platform} AND username = ${username.replace(/^@/, '')}
        ORDER BY viral_score DESC
        LIMIT 20
    `.catch(() => [])

    return NextResponse.json({
        cached_posts: rows,
        has_real_data: platform === 'instagram' ? hasAnyRealProvider() : platform === 'youtube',
    })
}
