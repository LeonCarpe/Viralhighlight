/**
 * Apify Instagram Scraper provider.
 *
 * Uses Apify's synchronous actor run API to fetch Instagram data without
 * the official Instagram API. Actors run on Apify's infrastructure with
 * residential proxy rotation built in.
 *
 * Required env var: APIFY_API_KEY
 * Optional env var: APIFY_MONTHLY_LIMIT (default: 200)
 *
 * Setup: https://apify.com → create account → get API token
 * Free tier: $5/month credit (~200 scraping requests)
 *
 * Actors used:
 *   - apify/instagram-profile-scraper  (account data, fast ~10s)
 *   - apify/instagram-scraper          (posts, medium ~30-60s)
 */
import type { ScraperProvider } from './types'
import type { ScrapedInstagramAccount, ScrapedInstagramPost } from '@/lib/social-scraper/types'

const APIFY_BASE = 'https://api.apify.com/v2'
const PROFILE_ACTOR = 'apify~instagram-profile-scraper'
const POSTS_ACTOR = 'apify~instagram-scraper'

// ── Raw Apify response shapes ──────────────────────────────────────────────────

interface ApifyProfile {
    username?: string
    fullName?: string
    biography?: string
    profilePicUrl?: string
    followersCount?: number
    followsCount?: number
    postsCount?: number
    verified?: boolean
    private?: boolean
    id?: string
}

interface ApifyPost {
    id?: string
    shortCode?: string
    type?: string           // 'Image' | 'Video' | 'Reel' | 'Sidecar'
    caption?: string
    likesCount?: number
    commentsCount?: number
    videoViewCount?: number
    timestamp?: string
    displayUrl?: string
    videoUrl?: string
    videoDuration?: number
    hashtags?: string[]
    isVideo?: boolean
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function getToken(): string | undefined {
    return process.env.APIFY_API_KEY
}

/**
 * Runs an Apify actor synchronously and returns the dataset items.
 * Uses the `run-sync-get-dataset-items` endpoint which blocks until
 * the run completes (up to `timeoutSecs`).
 */
async function runSyncActor<T>(
    actorId: string,
    input: object,
    timeoutSecs = 60
): Promise<T[] | null> {
    const token = getToken()
    if (!token) return null

    try {
        const res = await fetch(
            `${APIFY_BASE}/acts/${actorId}/run-sync-get-dataset-items?token=${token}&timeout=${timeoutSecs}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(input),
                signal: AbortSignal.timeout((timeoutSecs + 10) * 1000),
            }
        )

        if (!res.ok) {
            const body = await res.text().catch(() => '')
            console.error(`[apify/${actorId}] HTTP ${res.status}: ${body.slice(0, 200)}`)
            return null
        }

        return (await res.json()) as T[]
    } catch (err) {
        console.error(`[apify/${actorId}] request failed:`, err)
        return null
    }
}

// ── Normalizers ───────────────────────────────────────────────────────────────

function parseProfile(p: ApifyProfile, username: string): ScrapedInstagramAccount {
    return {
        id: p.id ?? '',
        username: p.username ?? username,
        display_name: p.fullName ?? username,
        biography: p.biography ?? '',
        thumbnail: p.profilePicUrl ?? '',
        follower_count: p.followersCount ?? 0,
        following_count: p.followsCount ?? 0,
        post_count: p.postsCount ?? 0,
        is_verified: p.verified ?? false,
        is_private: p.private ?? false,
        profile_url: `https://instagram.com/${p.username ?? username}`,
    }
}

function parsePost(p: ApifyPost, username: string): ScrapedInstagramPost {
    const caption = p.caption ?? ''
    const hashtags = p.hashtags ?? Array.from(caption.matchAll(/#\w+/g)).map(m => m[0].slice(1))
    const isVideo = p.isVideo ?? (p.type === 'Video' || p.type === 'Reel' || Boolean(p.videoUrl))
    const isReel = p.type === 'Reel' || (isVideo && Boolean(p.videoUrl))
    const id = p.id ?? p.shortCode ?? String(Date.now())

    return {
        post_id: id,
        shortcode: p.shortCode ?? id,
        username,
        caption,
        likes: p.likesCount ?? 0,
        comments: p.commentsCount ?? 0,
        views: p.videoViewCount ?? 0,
        timestamp: p.timestamp ? new Date(p.timestamp).toISOString() : new Date().toISOString(),
        thumbnail: p.displayUrl ?? '',
        video_url: p.videoUrl ?? '',
        is_video: isVideo,
        is_reel: isReel,
        duration_seconds: p.videoDuration ?? undefined,
        hashtags,
    }
}

// ── Provider ──────────────────────────────────────────────────────────────────

export const apifyProvider: ScraperProvider = {
    id: 'apify',
    name: 'Apify Instagram Scraper',
    get monthlyLimit() {
        return parseInt(process.env.APIFY_MONTHLY_LIMIT ?? '200')
    },
    priority: 2,

    isAvailable(): boolean {
        return Boolean(process.env.APIFY_API_KEY)
    },

    async getAccountData(username: string): Promise<ScrapedInstagramAccount | null> {
        const clean = username.replace(/^@/, '').toLowerCase()
        const results = await runSyncActor<ApifyProfile>(
            PROFILE_ACTOR,
            { usernames: [clean] },
            30
        )
        if (!results?.length) return null
        return parseProfile(results[0], clean)
    },

    async getPosts(username: string, limit = 30): Promise<ScrapedInstagramPost[]> {
        const clean = username.replace(/^@/, '').toLowerCase()
        const results = await runSyncActor<ApifyPost>(
            POSTS_ACTOR,
            {
                directUrls: [`https://www.instagram.com/${clean}/`],
                resultsType: 'posts',
                resultsLimit: Math.min(limit, 50),
            },
            90 // posts actor needs more time
        )
        if (!results?.length) return []
        return results.map(p => parsePost(p, clean))
    },

    async getPostDetails(postId: string): Promise<ScrapedInstagramPost | null> {
        const results = await runSyncActor<ApifyPost>(
            POSTS_ACTOR,
            {
                directUrls: [`https://www.instagram.com/p/${postId}/`],
                resultsType: 'posts',
                resultsLimit: 1,
            },
            45
        )
        if (!results?.length) return null
        return parsePost(results[0], '')
    },
}
