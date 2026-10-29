import { NextRequest, NextResponse } from 'next/server'
import { isValidSecret } from '@/lib/auth/secret'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { sql } from '@/lib/db'
import { z } from 'zod'
import { scorePost, computeBaseline } from '@/lib/viral-radar/scoring'
import type { Post, AccountBaseline } from '@/lib/viral-radar/types'

const postSchema = z.object({
    accountId: z.string().min(1).max(100),
    platform: z.enum(['tiktok', 'instagram', 'youtube', 'twitter']),
    postUrl: z.string().url().max(500),
    thumbnailUrl: z.string().url().max(500).optional(),
    caption: z.string().max(2000),
    hashtags: z.array(z.string().max(100)).max(30).default([]),
    views: z.number().int().min(0),
    likes: z.number().int().min(0),
    comments: z.number().int().min(0),
    shares: z.number().int().min(0),
    saves: z.number().int().min(0).optional(),
    postedAt: z.string().datetime(),
})

/**
 * GET /api/viral-radar/posts
 * Returns viral posts for the user's tracked accounts.
 * Query params: accountId (optional), viralOnly (boolean), limit (1-50)
 */
export async function GET(req: NextRequest) {
    const { searchParams } = req.nextUrl
    const accountId = searchParams.get('accountId')
    const viralOnly = searchParams.get('viralOnly') === 'true'
    const limit = Math.min(parseInt(searchParams.get('limit') ?? '20'), 50)

    const session = await getServerSession(authOptions)

    // If not logged in or no real data, return demo fallback
    if (!session) {
        const { demoViralPosts } = await import('@/lib/viral-radar/demo-data')
        let posts = demoViralPosts
        if (accountId) posts = posts.filter(p => p.post.accountId === accountId)
        if (viralOnly) posts = posts.filter(p => p.viralScore >= 70)
        return NextResponse.json({ posts: posts.slice(0, limit), demo: true })
    }

    try {
        // Query Neon: join posts → tracked_accounts filtered by user
        const rows = accountId
            ? await sql`
                SELECT p.*, ta.handle as account_handle, ta.platform as account_platform,
                       ta.user_id
                FROM posts p
                JOIN tracked_accounts ta ON p.account_id = ta.id
                WHERE ta.user_id = ${session.user.id}
                  AND p.account_id = ${accountId}
                  ${viralOnly ? sql`AND p.viral_score >= 70` : sql``}
                ORDER BY p.scanned_at DESC
                LIMIT ${limit}
              `
            : await sql`
                SELECT p.*, ta.handle as account_handle, ta.platform as account_platform,
                       ta.user_id
                FROM posts p
                JOIN tracked_accounts ta ON p.account_id = ta.id
                WHERE ta.user_id = ${session.user.id}
                  ${viralOnly ? sql`AND p.viral_score >= 70` : sql``}
                ORDER BY p.scanned_at DESC
                LIMIT ${limit}
              `

        // If no real posts yet, fall back to demo so the UI has something to show
        if (!rows.length) {
            const { demoViralPosts } = await import('@/lib/viral-radar/demo-data')
            let posts = demoViralPosts
            if (accountId) posts = posts.filter(p => p.post.accountId === accountId)
            if (viralOnly) posts = posts.filter(p => p.viralScore >= 70)
            return NextResponse.json({ posts: posts.slice(0, limit), demo: true })
        }

        // Shape rows into ViralPost-compatible objects
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const posts = rows.map((r: any) => ({
            id: r.id,
            viralScore: r.viral_score ?? 0,
            viralStatus: r.viral_status ?? 'normal',
            detectedAt: r.scanned_at,
            post: {
                id: r.id,
                accountId: r.account_id,
                platform: r.platform,
                postUrl: r.post_url,
                caption: r.caption,
                hashtags: r.hashtags ?? [],
                views: Number(r.views),
                likes: Number(r.likes),
                comments: Number(r.comments),
                shares: Number(r.shares),
                postedAt: r.posted_at,
                scannedAt: r.scanned_at,
            },
            account: {
                id: r.account_id,
                handle: r.account_handle,
                platform: r.account_platform,
            },
        }))

        return NextResponse.json({ posts })
    } catch (err) {
        console.error('[viral-radar/posts GET]', err)
        return NextResponse.json({ error: 'Failed to load posts' }, { status: 500 })
    }
}

/**
 * POST /api/viral-radar/posts
 * Ingests a new post, scores it, and stores it in Neon.
 * Called by the cron scanner or manual ingestion.
 */
export async function POST(req: NextRequest) {
    const cronSecret = req.headers.get('x-cron-secret')
    const isInternalCron = isValidSecret(cronSecret, process.env.CRON_SECRET)

    try {
        const body = await req.json().catch(() => null)
        if (!body) return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })

        const parsed = postSchema.safeParse(body)
        if (!parsed.success) {
            return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 })
        }

        const postData = parsed.data
        const now = new Date().toISOString()

        if (!isInternalCron) {
            const session = await getServerSession(authOptions)
            if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const post: Post = {
            id: `post_${Date.now()}`,
            accountId: postData.accountId,
            platform: postData.platform,
            postUrl: postData.postUrl,
            thumbnailUrl: postData.thumbnailUrl,
            caption: postData.caption,
            hashtags: postData.hashtags,
            views: postData.views,
            likes: postData.likes,
            comments: postData.comments,
            shares: postData.shares,
            saves: postData.saves,
            postedAt: postData.postedAt,
            scannedAt: now,
        }

        // Load baseline from Neon
        let baseline: AccountBaseline | null = null
        const baselineRows = await sql`
            SELECT * FROM account_baselines WHERE account_id = ${postData.accountId} LIMIT 1
        `
        if (baselineRows.length) {
            const b = baselineRows[0]
            baseline = {
                accountId: b.account_id,
                avgViews: Number(b.avg_views),
                avgLikes: Number(b.avg_likes),
                avgComments: Number(b.avg_comments),
                avgShares: Number(b.avg_shares),
                avgEngagementRate: Number(b.avg_engagement_rate),
                postsAnalyzed: b.posts_analyzed,
                calculatedAt: b.calculated_at,
            }
        } else {
            // Compute from existing posts
            const existingRows = await sql`
                SELECT views, likes, comments, shares, saves FROM posts
                WHERE account_id = ${postData.accountId}
                ORDER BY posted_at DESC LIMIT 30
            `
            if (existingRows.length > 0) {
                baseline = computeBaseline(postData.accountId, existingRows as unknown as Post[])
            }
        }

        const hoursOld = Math.max((Date.now() - new Date(postData.postedAt).getTime()) / 3_600_000, 0.5)
        const scoring = baseline
            ? scorePost({ post, baseline, hoursOld })
            : {
                  score: 0,
                  status: 'normal' as const,
                  isViral: false,
                  isHighViral: false,
                  viewsMultiplier: 1,
                  engagementMultiplier: 1,
                  growthVelocity: 'normal' as const,
                  engagementRate: 0,
                  engagementScore: 0,
                  viewsScore: 0,
                  growthVelocityScore: 0,
                  trendSignalScore: 0,
              }

        // Store in Neon
        const savedRows = await sql`
            INSERT INTO posts (
                account_id, platform, post_url, thumbnail_url, caption, hashtags,
                views, likes, comments, shares, saves, posted_at, scanned_at,
                viral_score, viral_status, is_detected_viral
            ) VALUES (
                ${postData.accountId}, ${postData.platform}, ${postData.postUrl},
                ${postData.thumbnailUrl ?? null}, ${postData.caption}, ${postData.hashtags},
                ${postData.views}, ${postData.likes}, ${postData.comments}, ${postData.shares},
                ${postData.saves ?? null}, ${postData.postedAt}, ${now},
                ${scoring.score}, ${scoring.status}, ${scoring.isViral}
            )
            ON CONFLICT DO NOTHING
            RETURNING *
        `

        if (scoring.isViral && savedRows.length) {
            void triggerAIAnalysis(savedRows[0].id, post, scoring.viewsMultiplier, scoring.engagementRate)
        }

        return NextResponse.json({ post: savedRows[0] ?? post, scoring })
    } catch (err) {
        console.error('[viral-radar/posts POST]', err)
        return NextResponse.json({ error: 'Failed to ingest post' }, { status: 500 })
    }
}

async function triggerAIAnalysis(postId: string, post: Post, viewsMultiplier: number, engagementRate: number) {
    try {
        const { analyzeViralPost } = await import('@/lib/viral-radar/ai-analysis')
        const insight = await analyzeViralPost(post, viewsMultiplier, engagementRate)
        if (!insight) return

        await sql`
            INSERT INTO ai_insights (post_id, hook_breakdown, content_structure, storytelling_pattern, why_viral, generated_at)
            VALUES (${postId}, ${insight.hookBreakdown}, ${insight.contentStructure}, ${insight.storytellingPattern}, ${insight.whyViral}, ${new Date().toISOString()})
            ON CONFLICT (post_id) DO NOTHING
        `
    } catch (err) {
        console.error('[viral-radar] AI analysis background task failed:', err)
    }
}
