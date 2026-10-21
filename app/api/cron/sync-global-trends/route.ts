import { NextRequest, NextResponse } from 'next/server'
import { timingSafeEqual } from 'crypto'
import { sql } from '@/lib/db'
import { fetchAccountVideos } from '@/lib/social'
import { analyzeAccountVideos } from '@/lib/viral-analysis'
import { GLOBAL_SEED_ACCOUNTS } from '@/lib/ai/seeds'

/**
 * GET /api/cron/sync-global-trends
 * Scheduled job to Refresh global trend context for the AI.
 * Triggers every 24 hours.
 */
export async function GET(req: NextRequest) {
    // Vercel Cron sends "Authorization: Bearer <CRON_SECRET>"; manual calls may use the other two
    const cronSecret =
        req.headers.get('x-cron-secret') ??
        req.headers.get('authorization')?.replace(/^Bearer /, '') ??
        req.nextUrl.searchParams.get('secret') ??
        ''
    const expected = process.env.CRON_SECRET ?? ''

    // Auth check
    if (expected) {
        const valid =
            cronSecret.length === expected.length &&
            timingSafeEqual(Buffer.from(cronSecret), Buffer.from(expected))
        if (!valid) {
            console.warn('[Cron/GlobalSync] Rejected request: bad or missing cron secret')
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }
    }

    console.log('[Cron/GlobalSync] Starting global trend synchronization...')
    const startTime = Date.now()
    let accountsProcessed = 0
    let totalVideosIngested = 0

    try {
        // Process a subset of seeds to avoid timeout if there are many (rotating cycle could be added later)
        // For now, we'll process all as they are limited to elite accounts.
        for (const seed of GLOBAL_SEED_ACCOUNTS) {
            try {
                console.log(`[Cron/GlobalSync] Fetching ${seed.platform} trends for ${seed.username}...`)

                // 1. Fetch last 15 videos (limited to keep it fast)
                const posts = await fetchAccountVideos(seed.platform, seed.username, 15)
                if (!posts.length) continue

                // 2. Score them to find the true virals
                const analysis = analyzeAccountVideos(seed.username, posts)

                // 3. Upsert high-performers into viral_videos
                // We prioritize videos with score >= 50 for global context
                const topPerformers = analysis.viral_candidates.filter(p => p.viral_score >= 50)

                if (topPerformers.length > 0) {
                    await Promise.all(
                        topPerformers.map(post => sql`
                            INSERT INTO viral_videos (
                                platform, username, video_id, video_url, thumbnail, caption,
                                hashtags, views, likes, comments, shares, saves,
                                viral_score, engagement_rate, posted_at, niche
                            ) VALUES (
                                ${post.platform}, ${seed.username}, ${post.video_id},
                                ${post.video_url}, ${post.thumbnail}, ${post.caption},
                                ${post.hashtags ?? []}, ${post.views}, ${post.likes},
                                ${post.comments}, ${post.shares}, ${post.saves ?? null},
                                ${post.viral_score}, ${post.engagement_rate},
                                ${post.timestamp}, ${seed.niche}
                            )
                            ON CONFLICT (platform, video_id) DO UPDATE SET
                                views = EXCLUDED.views,
                                likes = EXCLUDED.likes,
                                comments = EXCLUDED.comments,
                                viral_score = EXCLUDED.viral_score,
                                engagement_rate = EXCLUDED.engagement_rate,
                                analyzed_at = NOW()
                        `.catch(err => {
                            console.error(`[Cron/GlobalSync] Failed to upsert video ${post.video_id}:`, err)
                        }))
                    )
                    totalVideosIngested += topPerformers.length
                }

                accountsProcessed++
            } catch (err) {
                console.error(`[Cron/GlobalSync] Failed processing seed ${seed.username}:`, err)
            }
        }

        const duration = Date.now() - startTime
        console.log(`[Cron/GlobalSync] Sync complete. Processed ${accountsProcessed} accounts, ingested ${totalVideosIngested} trends. Duration: ${duration}ms`)

        return NextResponse.json({
            success: true,
            accountsProcessed,
            totalVideosIngested,
            durationMs: duration
        })

    } catch (err: any) {
        console.error('[Cron/GlobalSync] Critical failure:', err)
        return NextResponse.json({ error: 'Global sync failed' }, { status: 500 })
    }
}
