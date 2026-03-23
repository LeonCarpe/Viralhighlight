import { NextRequest, NextResponse } from 'next/server'
import { fetchYouTubeAccount, fetchYouTubeVideos } from '@/lib/social/youtube'
import { analyzeAccountVideos } from '@/lib/viral-analysis'
import { startActorRunAsync, isApifyConfigured } from '@/lib/scrapers/apify/client'
import { getTikTokPosts, getTikTokAccount } from '@/lib/social-scraper/tiktok'
import { getInstagramPosts, getInstagramAccount } from '@/lib/social-scraper/instagram'

/**
 * POST /api/viral-radar/browse-account
 *
 * No auth required, no credit cost.
 *
 * YouTube   → synchronous (Google API, < 3s — safe on Vercel Hobby)
 * Instagram → Apify async: starts actor run, returns { pending, jobId }
 * TikTok    → same as Instagram
 *
 * Client polls GET /api/viral-radar/browse-account/status?jobId=xxx every 3s.
 * Falls back to demo data when Apify is not configured or actor fails to start.
 */

const APIFY_ACTORS = {
    instagram: 'apify~instagram-api-scraper',
    tiktok: 'clockworks~tiktok-scraper',
} as const

function buildActorInput(platform: 'instagram' | 'tiktok', username: string, limit: number) {
    if (platform === 'instagram') {
        return { usernames: [username], resultsType: 'posts', resultsLimit: limit }
    }
    return { profiles: [`@${username}`], resultsPerPage: limit, shouldDownloadVideos: false }
}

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

        const safeLimit = Math.min(Math.max(limit, 1), 50)
        const clean = username.replace(/^@/, '').toLowerCase().trim()

        // ── YouTube: synchronous, always fast ──────────────────────────────────
        if (platform === 'youtube') {
            // Fetch account first to get channel_id, then pass it to videos (avoids duplicate API call)
            const account = await fetchYouTubeAccount(clean).catch(() => null)
            const posts = await fetchYouTubeVideos(clean, safeLimit, account?.channel_id)

            const analysis = analyzeAccountVideos(clean, posts)
            const accountData = account ?? {
                platform: 'youtube' as const,
                username: clean,
                display_name: `@${clean}`,
                thumbnail: '',
                profile_url: `https://youtube.com/@${clean}`,
                is_demo: analysis.is_demo,
            }

            return NextResponse.json({
                account: accountData,
                all_posts: analysis.all_posts,
                viral_candidates: analysis.viral_candidates,
                baseline: analysis.baseline,
                is_demo: analysis.is_demo,
                total: analysis.all_posts.length,
            })
        }

        // ── Instagram / TikTok: async via Apify ────────────────────────────────

        if (isApifyConfigured()) {
            const actor = APIFY_ACTORS[platform as 'instagram' | 'tiktok']
            const input = buildActorInput(platform as 'instagram' | 'tiktok', clean, safeLimit)
            const jobId = await startActorRunAsync(actor, input)

            if (jobId) {
                return NextResponse.json({
                    pending: true,
                    jobId,
                    platform,
                    username: clean,
                    limit: safeLimit,
                })
            }
        }

        // No Apify or actor failed to start → return demo data immediately
        const [demoPosts, demoAccount] = await Promise.all([
            platform === 'instagram' ? getInstagramPosts(clean, safeLimit) : getTikTokPosts(clean, safeLimit),
            platform === 'instagram' ? getInstagramAccount(clean) : getTikTokAccount(clean),
        ])

        const analysis = analyzeAccountVideos(clean, demoPosts)

        return NextResponse.json({
            account: demoAccount,
            all_posts: analysis.all_posts,
            viral_candidates: analysis.viral_candidates,
            baseline: analysis.baseline,
            is_demo: true,
            total: analysis.all_posts.length,
        })
    } catch (err) {
        console.error('[browse-account]', err)
        return NextResponse.json({ error: 'Failed to load account data' }, { status: 500 })
    }
}
