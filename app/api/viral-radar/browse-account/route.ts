import { NextRequest, NextResponse } from 'next/server'
import { fetchYouTubeAccount, fetchYouTubeVideos } from '@/lib/social/youtube'
import { fetchAccount, fetchAccountVideos } from '@/lib/social'
import { analyzeAccountVideos } from '@/lib/viral-analysis'
import { startActorRunAsync, isApifyConfigured } from '@/lib/scrapers/apify/client'
import type { SocialPost } from '@/lib/social/types'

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
 * Returns a 503 error when Apify is not configured (no demo fallback).
 */

const APIFY_ACTORS = {
    // apify/instagram-scraper uses browser automation (works when API-based actors are blocked)
    instagram: process.env.APIFY_INSTAGRAM_ACTOR ?? 'apify~instagram-scraper',
    tiktok: process.env.APIFY_TIKTOK_ACTOR ?? 'clockworks~tiktok-scraper',
} as const

function buildActorInput(platform: 'instagram' | 'tiktok', username: string, limit: number) {
    if (platform === 'instagram') {
        // apify/instagram-scraper (browser automation) requires directUrls, not usernames
        return {
            directUrls: [`https://www.instagram.com/${username}/`],
            resultsType: 'posts',
            resultsLimit: limit,
        }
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
            if (!process.env.YOUTUBE_API_KEY) {
                return NextResponse.json(
                    { error: 'YouTube API key not configured. Add YOUTUBE_API_KEY to your environment variables.' },
                    { status: 503 }
                )
            }

            const account = await fetchYouTubeAccount(clean).catch(() => null)
            if (!account) {
                return NextResponse.json(
                    { error: `YouTube channel "@${clean}" not found. Check the handle and try again.` },
                    { status: 404 }
                )
            }

            const posts = await fetchYouTubeVideos(clean, safeLimit, account.channel_id)
            if (!posts.length) {
                return NextResponse.json(
                    { error: `No videos found for "@${clean}". The channel may be empty or restricted.` },
                    { status: 404 }
                )
            }

            const analysis = analyzeAccountVideos(clean, posts)

            return NextResponse.json({
                account,
                all_posts: analysis.all_posts,
                viral_candidates: analysis.viral_candidates,
                baseline: analysis.baseline,
                is_demo: false,
                total: analysis.all_posts.length,
            })
        }

        // ── Instagram / TikTok: try fast providers first (RapidAPI / cache) ──
        // If they return real posts within 7s, respond immediately (no polling).
        // Otherwise fall through to the reliable Apify browser actor (60–90s).
        const FAST_TIMEOUT_MS = 7_000
        const fastPosts = await Promise.race([
            fetchAccountVideos(platform, clean, safeLimit).catch((): SocialPost[] => []),
            new Promise<SocialPost[]>(resolve => setTimeout(() => resolve([]), FAST_TIMEOUT_MS)),
        ])

        if (fastPosts.length && !fastPosts.some(p => p.is_demo)) {
            console.log(`[browse-account] fast path: ${fastPosts.length} posts for ${platform}/@${clean}`)
            const [account] = await Promise.all([
                fetchAccount(platform, clean).catch(() => null),
            ])
            const analysis = analyzeAccountVideos(clean, fastPosts)
            return NextResponse.json({
                account: account ?? {
                    platform,
                    username: clean,
                    display_name: `@${clean}`,
                    thumbnail: '',
                    profile_url: `https://${platform}.com/@${clean}`,
                    is_demo: false,
                },
                all_posts: analysis.all_posts,
                viral_candidates: analysis.viral_candidates,
                baseline: analysis.baseline,
                is_demo: false,
                total: analysis.all_posts.length,
            })
        }

        // ── Apify async (reliable browser actor, 60–90s) ───────────────────────

        if (!isApifyConfigured()) {
            return NextResponse.json(
                { error: 'Apify API key not configured. Add APIFY_API_KEY to your environment variables.' },
                { status: 503 }
            )
        }

        const actor = APIFY_ACTORS[platform as 'instagram' | 'tiktok']
        const input = buildActorInput(platform as 'instagram' | 'tiktok', clean, safeLimit)
        const jobId = await startActorRunAsync(actor, input)

        if (!jobId) {
            return NextResponse.json(
                { error: 'Failed to start scraper. Check that your Apify API key is valid and has credits available.' },
                { status: 502 }
            )
        }

        return NextResponse.json({
            pending: true,
            jobId,
            platform,
            username: clean,
            limit: safeLimit,
        })
    } catch (err) {
        console.error('[browse-account]', err)
        return NextResponse.json({ error: 'Failed to load account data' }, { status: 500 })
    }
}
