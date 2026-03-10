import { NextRequest, NextResponse } from 'next/server'
import { computeBaseline, scorePost, isViralSpike } from '@/lib/viral-radar/scoring'
import type { Post, AccountBaseline } from '@/lib/viral-radar/types'
import { sendViralAlertEmail } from '@/lib/email'
import { sql } from '@/lib/db'

/**
 * GET /api/cron/viral-scan
 * Periodic job that refreshes account baselines and re-scores recent posts.
 * Invoked by Vercel Cron (configure in vercel.json) every hour.
 *
 * vercel.json:
 * {
 *   "crons": [{ "path": "/api/cron/viral-scan", "schedule": "0 * * * *" }]
 * }
 *
 * Security: validates x-cron-secret header or CRON_SECRET env var.
 */
export async function GET(req: NextRequest) {
    const cronSecret = req.headers.get('x-cron-secret') ?? req.nextUrl.searchParams.get('secret')
    if (process.env.CRON_SECRET && cronSecret !== process.env.CRON_SECRET) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
        return NextResponse.json({ message: 'Supabase not configured — skipping scan', demo: true })
    }

    const startTime = Date.now()
    let accountsScanned = 0
    let postsUpdated = 0
    let viralDetected = 0

    try {
        const { createClient } = await import('@/lib/supabase/server')
        const supabase = await createClient()

        // 1. Load all active tracked accounts
        const { data: accounts, error: accErr } = await supabase
            .from('tracked_accounts')
            .select('id, user_id, platform')
            .eq('is_active', true)

        if (accErr) throw accErr
        if (!accounts?.length) return NextResponse.json({ message: 'No active accounts to scan' })

        for (const account of accounts) {
            try {
                // 2. Load recent posts for this account (last 30)
                const { data: recentPosts } = await supabase
                    .from('posts')
                    .select('*')
                    .eq('account_id', account.id)
                    .order('posted_at', { ascending: false })
                    .limit(30)

                if (!recentPosts?.length) continue

                // 3. Recompute baseline from last 20–30 posts
                const newBaseline = computeBaseline(account.id, recentPosts as Post[])

                // Upsert baseline
                await supabase.from('account_baselines').upsert({
                    account_id: account.id,
                    avg_views: newBaseline.avgViews,
                    avg_likes: newBaseline.avgLikes,
                    avg_comments: newBaseline.avgComments,
                    avg_shares: newBaseline.avgShares,
                    avg_engagement_rate: newBaseline.avgEngagementRate,
                    posts_analyzed: newBaseline.postsAnalyzed,
                    calculated_at: newBaseline.calculatedAt,
                }, { onConflict: 'account_id' })

                // 4. Re-score the 5 most recent posts
                const latestPosts = recentPosts.slice(0, 5)

                for (const rawPost of latestPosts) {
                    const post = rawPost as unknown as Post
                    const hoursOld = Math.max(
                        (Date.now() - new Date(post.postedAt).getTime()) / 3_600_000,
                        0.5
                    )

                    const scoring = scorePost({ post, baseline: newBaseline, hoursOld })

                    await supabase.from('posts')
                        .update({
                            viral_score: scoring.score,
                            viral_status: scoring.status,
                            is_detected_viral: scoring.isViral,
                        })
                        .eq('id', post.id)

                    postsUpdated++

                    // 5. If newly viral, create an alert and send email
                    if (scoring.isViral && !rawPost.is_detected_viral) {
                        viralDetected++
                        const description = `Post scored ${scoring.score}/100 with ${post.views.toLocaleString()} views (${scoring.viewsMultiplier.toFixed(1)}x above baseline).`

                        await supabase.from('viral_alerts').insert({
                            user_id: account.user_id,
                            type: scoring.isHighViral ? 'high_viral' : 'viral_post',
                            title: `${scoring.isHighViral ? 'High Viral' : 'Viral'} Detected`,
                            description,
                            related_post_id: post.id,
                            is_read: false,
                            created_at: new Date().toISOString(),
                        })

                        // Look up user email+name from Supabase profiles, then locale from Neon
                        const { data: profile } = await supabase
                            .from('profiles')
                            .select('email, name')
                            .eq('id', account.user_id)
                            .single()

                        if (profile?.email) {
                            const neonUser = await sql`
                                SELECT locale FROM users WHERE email = ${profile.email} LIMIT 1
                            `
                            const locale = neonUser[0]?.locale ?? 'en'

                            sendViralAlertEmail({
                                to: profile.email,
                                name: profile.name ?? '',
                                locale,
                                accountName: account.handle ?? account.id,
                                platform: account.platform,
                                score: scoring.score,
                                description,
                            }).catch(err => console.error('[cron] Failed to send viral alert email:', err))
                        }
                    }
                }

                accountsScanned++

                // Update last_scanned_at
                await supabase.from('tracked_accounts')
                    .update({ last_scanned_at: new Date().toISOString() })
                    .eq('id', account.id)
            } catch (accountErr) {
                console.error(`[cron] Error scanning account ${account.id}:`, accountErr)
            }
        }

        const duration = Date.now() - startTime
        return NextResponse.json({
            success: true,
            accountsScanned,
            postsUpdated,
            viralDetected,
            durationMs: duration,
        })
    } catch (err) {
        console.error('[cron/viral-scan]', err)
        return NextResponse.json({ error: 'Scan failed' }, { status: 500 })
    }
}
