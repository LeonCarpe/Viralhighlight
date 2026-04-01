import { NextRequest, NextResponse } from 'next/server'
import { fetchYouTubeAccount, fetchYouTubeVideos } from '@/lib/social/youtube'
import { fetchAccount, fetchAccountVideos } from '@/lib/social'
import { analyzeAccountVideos } from '@/lib/viral-analysis'
import { startActorRunAsync, isApifyConfigured } from '@/lib/scrapers/apify/client'
import { upsertUsername } from '@/lib/search/instagram-username-cache'
import type { SocialPost, SocialAccount } from '@/lib/social/types'

// Allow up to 60s on Vercel Pro (ignored on Hobby — hard limit 10s)
export const maxDuration = 60

/** Cache account username in Neon for instant dropdown (fire-and-forget) */
function cacheAccount(account: SocialAccount | Record<string, unknown>, platform: string) {
    if (!process.env.DATABASE_URL) return
    const a = account as Record<string, unknown>
    upsertUsername({
        username:        String(a.username ?? ''),
        full_name:       String(a.display_name ?? a.full_name ?? ''),
        followers:       Number(a.followers ?? a.follower_count ?? 0),
        is_verified:     Boolean(a.is_verified ?? false),
        profile_pic_url: String(a.thumbnail ?? a.profile_pic ?? ''),
        platform,
    }).catch(() => {})
}

/**
 * POST /api/viral-radar/browse-account
 *
 * Provider priority for Instagram:
 *   1. instagram-service (INSTAGRAM_SERVICE_URL) — synchronous, ~5-15s, uses own cookies
 *   2. RapidAPI / cache fast-path — synchronous, 7s timeout
 *   3. Apify browser actor — async polling, 60-90s
 *
 * YouTube → synchronous (Google API, < 3s)
 * TikTok  → RapidAPI fast-path → Apify async
 */

const APIFY_ACTORS = {
    instagram: process.env.APIFY_INSTAGRAM_ACTOR ?? 'apify~instagram-scraper',
    tiktok:    process.env.APIFY_TIKTOK_ACTOR    ?? 'clockworks~tiktok-scraper',
} as const

function buildActorInput(platform: 'instagram' | 'tiktok', username: string, limit: number) {
    if (platform === 'instagram') {
        return {
            directUrls:   [`https://www.instagram.com/${username}/`],
            resultsType:  'reels',
            resultsLimit: limit,
        }
    }
    return { profiles: [`@${username}`], resultsPerPage: limit, shouldDownloadVideos: false }
}

// ── instagram-service helpers ──────────────────────────────────────────────────

function extractHashtags(caption: string): string[] {
    return [...(caption.match(/#[\w\u00C0-\u017F]+/g) ?? [])].map(h => h.slice(1).toLowerCase())
}

function mapServicePosts(data: Record<string, unknown>, username: string): SocialPost[] {
    const posts = (data.all_posts as Record<string, unknown>[]) ?? []
    return posts
        .filter(p => (p.type as string) === 'reel')
        .map(p => ({
        platform:         'instagram' as const,
        username,
        video_id:         (p.shortcode as string) || (p.id as string),
        caption:          (p.caption as string) ?? '',
        views:            (p.views as number)    ?? 0,
        likes:            (p.likes as number)    ?? 0,
        comments:         (p.comments as number) ?? 0,
        shares:           0,
        timestamp:        (p.timestamp as string) || new Date().toISOString(),
        video_url:        (p.video_url as string)  || (p.url as string) || '',
        thumbnail:        (p.thumbnail as string) ?? '',
        hashtags:         extractHashtags((p.caption as string) ?? ''),
        duration_seconds: (p.duration as number)  || undefined,
        is_demo:          false,
    }))
}

function mapServiceAccount(profile: Record<string, unknown>): SocialAccount {
    return {
        platform:       'instagram',
        username:       profile.username as string,
        display_name:   (profile.full_name as string) || (profile.username as string),
        thumbnail:      (profile.profile_pic as string) ?? '',
        follower_count: (profile.followers as number)   ?? 0,
        profile_url:    (profile.profile_url as string) ?? `https://www.instagram.com/${profile.username}/`,
    }
}

async function callInstagramService(username: string, limit: number): Promise<{ posts: SocialPost[]; account: SocialAccount; hasAll: boolean }> {
    const base   = process.env.INSTAGRAM_SERVICE_URL!.replace(/\/$/, '')
    const secret = process.env.INSTAGRAM_SERVICE_SECRET ?? ''
    const headers: Record<string, string> = { 'Content-Type': 'application/json' }
    if (secret) headers['Authorization'] = `Bearer ${secret}`

    // instagram-service uses a dedicated Reels endpoint (/api/v1/clips/user/) —
    // it returns ONLY reels, no photos/carousels. Pass limit directly, no multiplier needed.
    // Each page = 20 reels; limit=20 → 1 page (~3s), limit=50 → 3 pages (~15s).
    const res = await fetch(`${base}/analysis/${encodeURIComponent(username)}?limit=${limit}`, {
        headers,
        signal: AbortSignal.timeout(55_000),
    })

    if (!res.ok) {
        let errorMsg = `HTTP ${res.status}`
        try {
            const errBody = await res.json() as Record<string, unknown>
            errorMsg = (errBody.error as string) ?? errorMsg
        } catch { /* use default */ }
        const err = Object.assign(new Error(errorMsg), { statusCode: res.status })
        throw err
    }

    const data    = await res.json() as Record<string, unknown>
    const posts   = mapServicePosts(data, username)
    const profile = (data.profile as Record<string, unknown>) ?? {}
    const account = mapServiceAccount(profile)
    return { posts, account, hasAll: posts.length < limit }
}

// ── Route handler ──────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => null)
        if (!body?.username || !body?.platform) {
            return NextResponse.json({ error: 'Missing username or platform' }, { status: 400 })
        }

        const { username, platform, limit = 50 } = body as {
            username:  string
            platform:  'youtube' | 'tiktok' | 'instagram'
            limit?:    number
        }

        if (!['youtube', 'tiktok', 'instagram'].includes(platform)) {
            return NextResponse.json({ error: 'Invalid platform' }, { status: 400 })
        }

        const safeLimit = Math.min(Math.max(limit, 1), 500)
        const clean     = username.replace(/^@/, '').toLowerCase().trim()

        // ── YouTube: synchronous ───────────────────────────────────────────────
        if (platform === 'youtube') {
            if (!process.env.YOUTUBE_API_KEY) {
                return NextResponse.json(
                    { error: 'YouTube no está configurado. Añade YOUTUBE_API_KEY a las variables de entorno para activar esta función.' },
                    { status: 503 }
                )
            }

            let account: (Awaited<ReturnType<typeof fetchYouTubeAccount>>) = null
            try {
                account = await fetchYouTubeAccount(clean)
            } catch (ytErr) {
                const e = ytErr as Error & { code?: string }
                if (e.code === 'QUOTA_EXCEEDED') {
                    return NextResponse.json({ error: 'Cuota de YouTube API agotada. Vuelve a intentarlo mañana.' }, { status: 429 })
                }
                if (e.code === 'API_KEY_ERROR') {
                    return NextResponse.json({ error: 'Error con la clave de YouTube API. Comprueba YOUTUBE_API_KEY en Vercel.' }, { status: 503 })
                }
            }
            if (!account) {
                return NextResponse.json(
                    { error: `Canal "@${clean}" no encontrado en YouTube. Prueba con el handle exacto (ej: @MrBeast) o el nombre del canal.` },
                    { status: 404 }
                )
            }

            const posts = await fetchYouTubeVideos(clean, safeLimit, account.channel_id)
            if (!posts.length) {
                return NextResponse.json(
                    { error: `No se encontraron vídeos para "@${clean}". El canal puede estar vacío o restringido.` },
                    { status: 404 }
                )
            }

            const analysis = analyzeAccountVideos(clean, posts)
            return NextResponse.json({
                account,
                all_posts:        analysis.all_posts,
                viral_candidates: analysis.viral_candidates,
                baseline:         analysis.baseline,
                is_demo:          false,
                total:            analysis.all_posts.length,
            })
        }

        // ── instagram-service (priority 1 for Instagram) ───────────────────────
        let instagramServiceFailed = false
        if (platform === 'instagram' && process.env.INSTAGRAM_SERVICE_URL) {
            try {
                console.log(`[browse-account] instagram-service: fetching @${clean}`)
                const { posts, account, hasAll } = await callInstagramService(clean, safeLimit)
                if (!posts.length) {
                    return NextResponse.json(
                        { error: `No posts found for @${clean}. The account may be private or the username is incorrect.` },
                        { status: 404 }
                    )
                }
                console.log(`[browse-account] instagram-service OK: ${posts.length} posts for @${clean}`)
                const analysis = analyzeAccountVideos(clean, posts)
                // Cache username for instant dropdown
                cacheAccount(account, platform)
                return NextResponse.json({
                    account,
                    all_posts:        analysis.all_posts,
                    viral_candidates: analysis.viral_candidates,
                    baseline:         analysis.baseline,
                    is_demo:          false,
                    total:            analysis.all_posts.length,
                    has_all_posts:    hasAll,  // true when fewer reels returned than requested (no more available)
                })
            } catch (e) {
                const err = e as Error & { statusCode?: number }
                instagramServiceFailed = true
                console.warn('[browse-account] instagram-service failed:', err.message)
            }
        }

        // ── RapidAPI / cache fast-path (priority 2) ────────────────────────────
        const FAST_TIMEOUT_MS = 7_000
        const fastPosts = await Promise.race([
            fetchAccountVideos(platform, clean, safeLimit).catch((): SocialPost[] => []),
            new Promise<SocialPost[]>(resolve => setTimeout(() => resolve([]), FAST_TIMEOUT_MS)),
        ])

        if (fastPosts.length && !fastPosts.some(p => p.is_demo)) {
            console.log(`[browse-account] fast path: ${fastPosts.length} posts for ${platform}/@${clean}`)
            const account = await fetchAccount(platform, clean).catch(() => null)
            const analysis = analyzeAccountVideos(clean, fastPosts)
            const acct = account ?? {
                platform,
                username: clean,
                display_name: `@${clean}`,
                thumbnail:    '',
                profile_url:  `https://${platform}.com/@${clean}`,
            }
            cacheAccount(acct, platform)
            return NextResponse.json({
                account: acct,
                all_posts:        analysis.all_posts,
                viral_candidates: analysis.viral_candidates,
                baseline:         analysis.baseline,
                is_demo:          false,
                total:            analysis.all_posts.length,
            })
        }

        // ── Apify async (priority 3, 60-90s) ───────────────────────────────────
        // When instagram-service is configured and already failed, don't trigger
        // the slow Apify fallback (30-90s) — return a fast error instead.
        if (instagramServiceFailed) {
            return NextResponse.json(
                { error: `Could not load @${clean}. The instagram-service failed for this account. Try again in a moment.` },
                { status: 503 }
            )
        }

        if (!isApifyConfigured()) {
            return NextResponse.json(
                { error: 'No scraper configured. Add INSTAGRAM_SERVICE_URL or APIFY_API_KEY to your environment variables.' },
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

        return NextResponse.json({ pending: true, jobId, platform, username: clean, limit: safeLimit })
    } catch (err) {
        console.error('[browse-account]', err)
        return NextResponse.json({ error: 'Failed to load account data' }, { status: 500 })
    }
}
