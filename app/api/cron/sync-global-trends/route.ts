import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/lib/db'
import { bearerToken, isValidSecret } from '@/lib/auth/secret'
import { fetchAccountVideos } from '@/lib/social'
import { analyzeAccountVideos } from '@/lib/viral-analysis'
import { GLOBAL_SEED_ACCOUNTS } from '@/lib/ai/seeds'

import { sendTelegramNotification } from '@/lib/telegram'
import { getTrendsAgeDays, TRENDS_STALE_AFTER_DAYS } from '@/lib/data/current-trends'

const MAX_POST_AGE_DAYS = 45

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
    let demoSkipped = 0

    try {
        // Process a subset of seeds to avoid timeout if there are many (rotating cycle could be added later)
        // For now, we'll process all as they are limited to elite accounts.
        for (const seed of GLOBAL_SEED_ACCOUNTS) {
            try {
                console.log(`[Cron/GlobalSync] Fetching ${seed.platform} trends for ${seed.username}...`)

                // 1. Fetch last 15 videos (limited to keep it fast)
                const posts = await fetchAccountVideos(seed.platform, seed.username, 15)
                if (!posts.length) continue

                // Demo/fallback posts are fabricated placeholders: never store them as real trends
                if (posts.some(p => p.is_demo)) {
                    demoSkipped++
                    console.warn(
                        `[Cron/GlobalSync] ${seed.platform}/${seed.username}: provider returned demo data, skipped`
                    )
                    continue
                }

                // 2. Score them to find the true virals
                const analysis = analyzeAccountVideos(seed.username, posts)

                // 3. Upsert high-performers into viral_videos
                // We prioritize videos with score >= 50 for global context, and only fresh posts:
                // old hits are not "what is trending now"
                const cutoff = Date.now() - MAX_POST_AGE_DAYS * 86_400_000
                const topPerformers = analysis.viral_candidates.filter(
                    p => p.viral_score >= 50 && new Date(p.timestamp).getTime() >= cutoff
                )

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

        if (demoSkipped > 0) {
            sendTelegramNotification(
                `⚠️ <b>sync-global-trends</b>\n${demoSkipped} account(s) returned demo data and were skipped (Apify quota or provider keys?). Processed ${accountsProcessed}.`
            ).catch(err => console.error('[Cron/GlobalSync] Telegram failed:', err))
        }

        // The curated trends file feeds every tool prompt; it is ignored after TRENDS_STALE_AFTER_DAYS, so warn before that
        const trendsAge = getTrendsAgeDays()
        if (trendsAge >= 21 && trendsAge % 3 === 0) {
            sendTelegramNotification(
                `🗓 <b>current_trends.json</b> is ${trendsAge} days old; tools stop using it after ${TRENDS_STALE_AFTER_DAYS} days. Refresh the TikTok/Instagram trend research.`
            ).catch(err => console.error('[Cron/GlobalSync] Telegram failed:', err))
        }

        const duration = Date.now() - startTime
        console.log(
            `[Cron/GlobalSync] Sync complete. Processed ${accountsProcessed} accounts, ingested ${totalVideosIngested} trends. Duration: ${duration}ms`
        )

        return NextResponse.json({
            success: true,
            accountsProcessed,
            totalVideosIngested,
            demoSkipped,
            durationMs: duration,
        })
    } catch (err: any) {
        console.error('[Cron/GlobalSync] Critical failure:', err)
        return NextResponse.json({ error: 'Global sync failed' }, { status: 500 })
    }
}
