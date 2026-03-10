import { NextRequest, NextResponse } from 'next/server'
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
 * Returns viral posts and recent posts for the user's tracked accounts.
 * Query params: accountId (optional), viralOnly (boolean), limit (1-50)
 */
export async function GET(req: NextRequest) {
    const { searchParams } = req.nextUrl
    const accountId = searchParams.get('accountId')
    const viralOnly = searchParams.get('viralOnly') === 'true'
    const limit = Math.min(parseInt(searchParams.get('limit') ?? '20'), 50)

    try {
        if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
            const { createClient } = await import('@/lib/supabase/server')
            const supabase = await createClient()
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

            let query = supabase
                .from('viral_posts_view')
                .select('*')
                .eq('user_id', user.id)
                .order('detected_at', { ascending: false })
                .limit(limit)

            if (accountId) query = query.eq('account_id', accountId)
            if (viralOnly) query = query.gte('viral_score', 70)

            const { data, error } = await query
            if (error) throw error
            return NextResponse.json({ posts: data ?? [] })
        }

        // Demo fallback
        const { demoViralPosts } = await import('@/lib/viral-radar/demo-data')
        let posts = demoViralPosts
        if (accountId) posts = posts.filter(p => p.post.accountId === accountId)
        if (viralOnly) posts = posts.filter(p => p.viralScore >= 70)
        return NextResponse.json({ posts: posts.slice(0, limit), demo: true })
    } catch (err) {
        console.error('[viral-radar/posts GET]', err)
        return NextResponse.json({ error: 'Failed to load posts' }, { status: 500 })
    }
}

/**
 * POST /api/viral-radar/posts
 * Ingests a new post, scores it against the account baseline, and stores it.
 * This endpoint is called by the cron scanner or manual ingestion.
 */
export async function POST(req: NextRequest) {
    // Verify this is an internal call or from a trusted source
    const cronSecret = req.headers.get('x-cron-secret')
    const isInternalCron = cronSecret === process.env.CRON_SECRET

    try {
        const body = await req.json().catch(() => null)
        if (!body) return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })

        const parsed = postSchema.safeParse(body)
        if (!parsed.success) {
            return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 })
        }

        const postData = parsed.data
        const now = new Date().toISOString()

        // Build a temporary Post object for scoring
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

        let baseline: AccountBaseline | null = null

        if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
            const { createClient } = await import('@/lib/supabase/server')
            const supabase = await createClient()

            if (!isInternalCron) {
                const { data: { user } } = await supabase.auth.getUser()
                if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
            }

            // Load baseline
            const { data: baselineData } = await supabase
                .from('account_baselines')
                .select('*')
                .eq('account_id', postData.accountId)
                .single()

            if (baselineData) {
                baseline = {
                    accountId: baselineData.account_id,
                    avgViews: baselineData.avg_views,
                    avgLikes: baselineData.avg_likes,
                    avgComments: baselineData.avg_comments,
                    avgShares: baselineData.avg_shares,
                    avgEngagementRate: baselineData.avg_engagement_rate,
                    postsAnalyzed: baselineData.posts_analyzed,
                    calculatedAt: baselineData.calculated_at,
                }
            } else {
                // Compute baseline from existing posts
                const { data: existingPosts } = await supabase
                    .from('posts')
                    .select('views, likes, comments, shares, saves')
                    .eq('account_id', postData.accountId)
                    .order('posted_at', { ascending: false })
                    .limit(30)

                if (existingPosts && existingPosts.length > 0) {
                    baseline = computeBaseline(postData.accountId, existingPosts as Post[])
                }
            }
        } else {
            // Demo baseline
            const { demoBaselines } = await import('@/lib/viral-radar/demo-data')
            baseline = demoBaselines.find(b => b.accountId === postData.accountId) ?? null
        }

        // Score the post
        const hoursOld = Math.max(
            (Date.now() - new Date(postData.postedAt).getTime()) / 3_600_000,
            0.5
        )

        const scoring = baseline
            ? scorePost({ post, baseline, hoursOld })
            : { score: 0, status: 'normal' as const, isViral: false, isHighViral: false, viewsMultiplier: 1, engagementMultiplier: 1, growthVelocity: 'normal' as const, engagementRate: 0, engagementScore: 0, viewsScore: 0, growthVelocityScore: 0, trendSignalScore: 0 }

        post.viralScore = scoring.score
        post.viralStatus = scoring.status
        post.isDetectedViral = scoring.isViral

        if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
            const { createClient } = await import('@/lib/supabase/server')
            const supabase = await createClient()

            // Store post
            const { data: savedPost, error: postError } = await supabase
                .from('posts')
                .insert({
                    account_id: postData.accountId,
                    platform: postData.platform,
                    post_url: postData.postUrl,
                    thumbnail_url: postData.thumbnailUrl,
                    caption: postData.caption,
                    hashtags: postData.hashtags,
                    views: postData.views,
                    likes: postData.likes,
                    comments: postData.comments,
                    shares: postData.shares,
                    saves: postData.saves,
                    posted_at: postData.postedAt,
                    scanned_at: now,
                    viral_score: scoring.score,
                    viral_status: scoring.status,
                    is_detected_viral: scoring.isViral,
                })
                .select()
                .single()

            if (postError) throw postError

            // If viral, trigger async AI analysis (non-blocking)
            if (scoring.isViral && savedPost) {
                void triggerAIAnalysis(savedPost.id, post, scoring.viewsMultiplier, scoring.engagementRate)
            }

            return NextResponse.json({ post: savedPost, scoring })
        }

        return NextResponse.json({ post, scoring, demo: true })
    } catch (err) {
        console.error('[viral-radar/posts POST]', err)
        return NextResponse.json({ error: 'Failed to ingest post' }, { status: 500 })
    }
}

async function triggerAIAnalysis(
    postId: string,
    post: Post,
    viewsMultiplier: number,
    engagementRate: number
) {
    try {
        const { analyzeViralPost } = await import('@/lib/viral-radar/ai-analysis')
        const insight = await analyzeViralPost(post, viewsMultiplier, engagementRate)
        if (!insight) return

        const { createClient } = await import('@/lib/supabase/server')
        const supabase = await createClient()
        await supabase.from('ai_insights').insert({
            post_id: postId,
            hook_breakdown: insight.hookBreakdown,
            content_structure: insight.contentStructure,
            storytelling_pattern: insight.storytellingPattern,
            why_viral: insight.whyViral,
            generated_at: new Date().toISOString(),
        })
    } catch (err) {
        console.error('[viral-radar] AI analysis background task failed:', err)
    }
}
