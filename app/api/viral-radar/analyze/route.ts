import { NextRequest, NextResponse } from 'next/server'
import { analyzeViralPost, generateTrendInsight } from '@/lib/viral-radar/ai-analysis'
import { sql } from '@/lib/db'
import type { Post } from '@/lib/viral-radar/types'

/**
 * POST /api/viral-radar/analyze
 * Generates AI insights for a viral post or a set of posts (trend analysis).
 *
 * Body:
 *   { type: 'post', postId: string }           → single post analysis
 *   { type: 'trend', postIds: string[] }        → multi-post trend report
 */
export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => null)
        if (!body?.type) return NextResponse.json({ error: 'Missing type' }, { status: 400 })

        if (body.type === 'post') {
            const { postId, post, viewsMultiplier, engagementRate } = body

            if (!post && !postId) {
                return NextResponse.json({ error: 'Missing postId or post data' }, { status: 400 })
            }

            let postData: Post | null = post ?? null

            // Look up in Neon if only an ID was provided
            if (!postData && postId) {
                const rows = await sql`SELECT * FROM posts WHERE id = ${postId} LIMIT 1`
                if (rows.length) {
                    const r = rows[0]
                    postData = {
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
                    }
                }
            }

            // Demo fallback
            if (!postData) {
                const { demoViralPosts } = await import('@/lib/viral-radar/demo-data')
                const found = demoViralPosts.find(vp => vp.id === postId || vp.post.id === postId)
                postData = found?.post ?? null
            }

            if (!postData) return NextResponse.json({ error: 'Post not found' }, { status: 404 })

            const insight = await analyzeViralPost(postData, viewsMultiplier ?? 3, engagementRate ?? 0.1)
            if (!insight) {
                return NextResponse.json({ error: 'Analysis not available' }, { status: 503 })
            }

            return NextResponse.json({ insight })
        }

        if (body.type === 'trend') {
            const { posts } = body
            if (!Array.isArray(posts) || posts.length < 2) {
                return NextResponse.json({ error: 'Need at least 2 posts for trend analysis' }, { status: 400 })
            }

            const trend = await generateTrendInsight(posts)
            if (!trend) {
                return NextResponse.json({ error: 'Trend analysis not available' }, { status: 503 })
            }

            return NextResponse.json({ trend })
        }

        return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
    } catch (err) {
        console.error('[viral-radar/analyze POST]', err)
        return NextResponse.json({ error: 'Analysis failed' }, { status: 500 })
    }
}
