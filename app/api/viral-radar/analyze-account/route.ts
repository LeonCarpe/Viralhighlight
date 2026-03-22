import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { checkAndDeductCredits } from '@/lib/credits/service'
import { fetchAccount, fetchAccountVideos } from '@/lib/social'
import { analyzeAccountVideos } from '@/lib/viral-analysis'
import { analyzePostContent } from '@/lib/viral-radar/content-analyzer'
import { detectPatterns } from '@/lib/viral-radar/pattern-detector'
import { generateScripts } from '@/lib/viral-radar/script-generator'
import { sql } from '@/lib/db'

/**
 * POST /api/viral-radar/analyze-account
 *
 * Body: { username, platform, limit?, niche? }
 *
 * Pipeline:
 *   1. Fetch last 20–30 posts via Apify/RapidAPI
 *   2. Score every post → detect viral candidates (score ≥ 45)
 *   3. Analyze top 5 viral posts: format, hook, emotional triggers, structure
 *   4. Detect cross-video patterns
 *   5. Generate 3 original scripts inspired by patterns
 *
 * Cost: 10 credits
 */
export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => null)
        if (!body?.username || !body?.platform) {
            return NextResponse.json({ error: 'Missing username or platform' }, { status: 400 })
        }

        const { username, platform, limit = 30, niche } = body as {
            username: string
            platform: 'youtube' | 'tiktok' | 'instagram'
            limit?: number
            niche?: string
        }

        if (!['youtube', 'tiktok', 'instagram'].includes(platform)) {
            return NextResponse.json({ error: 'Invalid platform' }, { status: 400 })
        }

        // ── Auth + credits ─────────────────────────────────────────────────────
        const session = await getServerSession(authOptions)
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const userRow = await sql`SELECT plan FROM users WHERE id = ${session.user.id} LIMIT 1`
        const plan = userRow[0]?.plan ?? 'free'

        const credit = await checkAndDeductCredits(session.user.id, 10, 'analyze-account', '')
        if (!credit.ok) {
            return NextResponse.json(
                { error: 'Insufficient credits', creditsRemaining: credit.remaining },
                { status: 402 }
            )
        }

        // ── Fetch social data ──────────────────────────────────────────────────
        const [account, posts] = await Promise.all([
            fetchAccount(platform, username),
            fetchAccountVideos(platform, username, Math.min(limit, 50)),
        ])

        if (!posts.length) {
            return NextResponse.json(
                { error: 'No posts found for this account. Check the username and platform.', code: 'no_posts_found' },
                { status: 404 }
            )
        }

        // ── Step 1: Viral detection ────────────────────────────────────────────
        const analysis = analyzeAccountVideos(username, posts)

        // Take top 5 viral candidates for deep analysis
        const topViral = analysis.viral_candidates.slice(0, 5)

        // ── Step 2: Per-video content analysis (rule-based, instant) ──────────
        const contentAnalyses = topViral.map(p => analyzePostContent(p))

        // ── Step 3: Cross-video pattern detection ─────────────────────────────
        const patterns = detectPatterns(contentAnalyses)

        // ── Step 4: Script generation (one AI call) ───────────────────────────
        const viralHooks = contentAnalyses.map(a => a.hook).filter(Boolean)
        const scripts = await generateScripts(patterns, platform, viralHooks, niche, plan)

        // ── Cache viral candidates to DB ───────────────────────────────────────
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

        // Merge content_analysis into each viral candidate for the response
        const analysisMap = new Map(contentAnalyses.map(a => [a.post_id, a]))
        const enrichedCandidates = analysis.viral_candidates.map(p => ({
            ...p,
            content_analysis: analysisMap.get(p.video_id) ?? null,
        }))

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
            viral_candidates: enrichedCandidates,
            all_posts: analysis.all_posts,
            total: posts.length,
            insights: {
                avg_views:          patterns.avg_views,
                avg_engagement:     patterns.avg_engagement_rate,
                patterns_detected:  patterns,
            },
            scripts,
            is_demo: analysis.is_demo,
            creditsRemaining: credit.remaining,
            plan,
        })
    } catch (err) {
        console.error('[analyze-account]', err)
        return NextResponse.json({ error: 'Analysis failed' }, { status: 500 })
    }
}
