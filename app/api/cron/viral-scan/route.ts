import { NextRequest, NextResponse } from 'next/server'
import { computeBaseline, scorePost } from '@/lib/viral-radar/scoring'
import type { Post } from '@/lib/viral-radar/types'
import { sendViralAlertEmail } from '@/lib/email'
import { sql } from '@/lib/db'
import { bearerToken, isValidSecret } from '@/lib/auth/secret'
import { sendTelegramNotification } from '@/lib/telegram'

/**
 * GET /api/cron/viral-scan
 * Periodic job that refreshes account baselines and re-scores recent posts.
 * Invoked by Vercel Cron (configure in vercel.json) every hour.
 *
 * vercel.json:
 * {
 *   "crons": [{ "path": "/api/cron/viral-scan", "schedule": "0 * * * *" }]
 * }
 */
export async function GET(req: NextRequest) {
    // GitHub Actions sends x-cron-secret; Vercel Cron sends Authorization: Bearer
    const cronSecret = req.headers.get('x-cron-secret') ?? bearerToken(req)
    if (!isValidSecret(cronSecret, process.env.CRON_SECRET)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const startTime = Date.now()
    let accountsScanned = 0
    let postsUpdated = 0
    let viralDetected = 0

    try {
        // 1. Load all active tracked accounts with their owner's data
        const accounts = await sql`
            SELECT ta.id, ta.user_id, ta.platform, ta.handle,
                   u.email, u.name, u.locale
            FROM tracked_accounts ta
            JOIN users u ON ta.user_id = u.id
            WHERE ta.is_active = TRUE
        `

        if (!accounts.length) {
            return NextResponse.json({ message: 'No active accounts to scan' })
        }

        for (const account of accounts) {
            try {
                // 2. Load recent posts for this account (last 30)
                const recentRows = await sql`
                    SELECT * FROM posts
                    WHERE account_id = ${account.id}
                    ORDER BY posted_at DESC
                    LIMIT 30
                `

                if (!recentRows.length) continue

                const recentPosts = recentRows as unknown as Post[]

                // 3. Recompute baseline and upsert
                const newBaseline = computeBaseline(account.id, recentPosts)

                await sql`
                    INSERT INTO account_baselines (
                        account_id, avg_views, avg_likes, avg_comments, avg_shares,
                        avg_engagement_rate, posts_analyzed, calculated_at
                    ) VALUES (
                        ${account.id}, ${newBaseline.avgViews}, ${newBaseline.avgLikes},
                        ${newBaseline.avgComments}, ${newBaseline.avgShares},
                        ${newBaseline.avgEngagementRate}, ${newBaseline.postsAnalyzed},
                        ${newBaseline.calculatedAt}
                    )
                    ON CONFLICT (account_id) DO UPDATE SET
                        avg_views = EXCLUDED.avg_views,
                        avg_likes = EXCLUDED.avg_likes,
                        avg_comments = EXCLUDED.avg_comments,
                        avg_shares = EXCLUDED.avg_shares,
                        avg_engagement_rate = EXCLUDED.avg_engagement_rate,
                        posts_analyzed = EXCLUDED.posts_analyzed,
                        calculated_at = EXCLUDED.calculated_at
                `

                // 4. Re-score the 5 most recent posts
                for (const rawPost of recentRows.slice(0, 5)) {
                    const post = rawPost as unknown as Post
                    const hoursOld = Math.max((Date.now() - new Date(post.postedAt).getTime()) / 3_600_000, 0.5)

                    const scoring = scorePost({ post, baseline: newBaseline, hoursOld })

                    await sql`
                        UPDATE posts SET
                            viral_score = ${scoring.score},
                            viral_status = ${scoring.status},
                            is_detected_viral = ${scoring.isViral}
                        WHERE id = ${post.id}
                    `
                    postsUpdated++

                    // 5. If newly viral, insert alert and send email
                    if (scoring.isViral && !(rawPost as { is_detected_viral?: boolean }).is_detected_viral) {
                        viralDetected++
                        const description = `Post scored ${scoring.score}/100 with ${Number(post.views).toLocaleString()} views (${scoring.viewsMultiplier.toFixed(1)}x above baseline).`

                        await sql`
                            INSERT INTO viral_alerts (user_id, type, title, description, related_post_id, is_read)
                            VALUES (
                                ${account.user_id},
                                ${scoring.isHighViral ? 'high_viral' : 'viral_post'},
                                ${scoring.isHighViral ? 'High Viral Detected' : 'Viral Post Detected'},
                                ${description},
                                ${post.id},
                                FALSE
                            )
                        `

                        if (account.email) {
                            sendViralAlertEmail({
                                to: account.email,
                                name: account.name ?? '',
                                locale: account.locale ?? 'en',
                                accountName: account.handle ?? account.id,
                                platform: account.platform,
                                score: scoring.score,
                                views: Number(post.views),
                                multiplier: scoring.viewsMultiplier,
                            }).catch(err => console.error('[cron] email failed:', err))
                        }
                    }
                }

                accountsScanned++
                await sql`UPDATE tracked_accounts SET last_scanned_at = NOW() WHERE id = ${account.id}`
            } catch (accountErr) {
                console.error(`[cron] Error scanning account ${account.id}:`, accountErr)
            }
        }

        return NextResponse.json({
            success: true,
            accountsScanned,
            postsUpdated,
        const message = `✅ <b>viral-scan cron</b>\nScanned: ${accountsScanned} | Updated: ${postsUpdated} | Viral: ${viralDetected} | ${duration}ms`
        sendTelegramNotification(message).catch(err => console.error('[viral-scan] Telegram failed:', err))
            viralDetected,
        const message = `❌ <b>viral-scan cron FAILED</b>\n${String(err).slice(0, 100)}`
        sendTelegramNotification(message).catch(e => console.error('[viral-scan] Telegram failed:', e))
            durationMs: Date.now() - startTime,
        })
    } catch (err) {
        console.error('[cron/viral-scan]', err)
        return NextResponse.json({ error: 'Scan failed' }, { status: 500 })
    }
}

// Telegram notification imported at top after other imports
// Add after: import { bearerToken, isValidSecret } from '@/lib/auth/secret'
// import { sendTelegramNotification } from '@/lib/telegram'
// And send notifications on success/error (see cleanup-inactive for pattern)
