import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/lib/db'
import { bearerToken, isValidSecret } from '@/lib/auth/secret'
import { fetchAccountVideos } from '@/lib/social'
import { analyzeAccountVideos } from '@/lib/viral-analysis'
import { GLOBAL_SEED_ACCOUNTS } from '@/lib/ai/seeds'

import { sendTelegramNotification } from '@/lib/telegram'
/**
 * GET /api/cron/sync-global-trends
 * Scheduled job to Refresh global trend context for the AI.
 * Triggers every 24 hours.
 */
export async function GET(req: NextRequest) {
    // Vercel Cron sends "Authorization: Bearer <CRON_SECRET>"; manual calls may use x-cron-secret
    const cronSecret = req.headers.get('x-cron-secret') ?? bearerToken(req)
    if (!isValidSecret(cronSecret, process.env.CRON_SECRET)) {
        console.warn('[Cron/GlobalSync] Rejected request: bad or missing cron secret')
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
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
                        topPerformers.map(post =>
                            sql`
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
                            })
                        )
                    )
                    totalVideosIngested += topPerformers.length
                }

                accountsProcessed++
            } catch (err) {
                console.error(`[Cron/GlobalSync] Failed processing seed ${seed.username}:`, err)
            }
        }

        const duration = Date.now() - startTime
        console.log(
            `[Cron/GlobalSync] Sync complete. Processed ${accountsProcessed} accounts, ingested ${totalVideosIngested} trends. Duration: ${duration}ms`
        )

        const message = `✅ <b>sync-global-trends cron</b>\nProcessed: ${accountsProcessed} accounts | Ingested: ${totalVideosIngested} videos | ${duration}ms`
        sendTelegramNotification(message).catch(err => console.error('[sync-global-trends] Telegram failed:', err))
        return NextResponse.json({
            success: true,
            accountsProcessed,
            totalVideosIngested,
            durationMs: duration,
        const message = `❌ <b>sync-global-trends cron FAILED</b>\n${String(err).slice(0, 100)}`
        sendTelegramNotification(message).catch(e => console.error('[sync-global-trends] Telegram failed:', e))
        })
    } catch (err: any) {
        console.error('[Cron/GlobalSync] Critical failure:', err)
        return NextResponse.json({ error: 'Global sync failed' }, { status: 500 })
    }
}
