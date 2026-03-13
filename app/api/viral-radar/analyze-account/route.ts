import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { checkAndDeductCredits } from '@/lib/credits/service'
import { fetchAccount, fetchAccountVideos } from '@/lib/social'
import { analyzeAccountVideos } from '@/lib/viral-analysis'
import { sql } from '@/lib/db'

/**
 * POST /api/viral-radar/analyze-account
 *
 * Body: { username: string, platform: 'youtube' | 'tiktok' | 'instagram', limit?: number }
 *
 * Cost: 5 credits
 * Returns: { account, baseline, viral_candidates, all_posts, is_demo }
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

        // Auth + credits
        const session = await getServerSession(authOptions)
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const userRow = await sql`SELECT plan FROM users WHERE id = ${session.user.id} LIMIT 1`
        const plan = userRow[0]?.plan ?? 'free'

        const credit = await checkAndDeductCredits(session.user.id, 5, 'analyze-account', '')
        if (!credit.ok) {
            return NextResponse.json(
                { error: 'Insufficient credits', creditsRemaining: credit.remaining },
                { status: 402 }
            )
        }

        // Fetch social data (real for YouTube, demo library for TikTok/Instagram)
        const [account, posts] = await Promise.all([
            fetchAccount(platform, username),
            fetchAccountVideos(platform, username, Math.min(limit, 50)),
        ])

        if (!posts.length) {
            return NextResponse.json(
                { error: 'No posts found for this account. Check the username and platform.' },
                { status: 404 }
            )
        }

        // Run viral detection pipeline
        const analysis = analyzeAccountVideos(username, posts)

        // Cache viral candidates in DB for later reference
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
                        ${post.viral_score}, ${post.engagement_rate},
                        ${post.timestamp}
                    )
                    ON CONFLICT (platform, video_id) DO UPDATE SET
                        views = EXCLUDED.views,
                        likes = EXCLUDED.likes,
                        comments = EXCLUDED.comments,
                        viral_score = EXCLUDED.viral_score,
                        engagement_rate = EXCLUDED.engagement_rate
                `.catch(() => {/* ignore insert errors */})
            }
        }

        return NextResponse.json({
            account: account ?? {
                platform,
                username,
                display_name: username,
                thumbnail: '',
                profile_url: `https://${platform}.com/${username}`,
                is_demo: analysis.is_demo,
            },
            baseline: analysis.baseline,
            viral_candidates: analysis.viral_candidates,
            all_posts: analysis.all_posts,
            total: posts.length,
            is_demo: analysis.is_demo,
            creditsRemaining: credit.remaining,
            plan,
        })
    } catch (err) {
        console.error('[analyze-account]', err)
        return NextResponse.json({ error: 'Analysis failed' }, { status: 500 })
    }
}
