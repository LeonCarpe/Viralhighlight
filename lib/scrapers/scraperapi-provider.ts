/**
 * ScraperAPI Instagram provider.
 *
 * Uses ScraperAPI as a rotating-proxy layer to fetch Instagram's
 * internal web API endpoints that are publicly accessible for
 * non-private accounts.
 *
 * Required env var: SCRAPERAPI_KEY
 * Optional env var: SCRAPERAPI_MONTHLY_LIMIT (default: 1000)
 *
 * Setup: https://www.scraperapi.com → free account → copy API key
 * Free tier: 1,000 requests/month
 *
 * Endpoints used (no auth required for public accounts):
 *   GET /api/v1/users/web_profile_info/?username=USERNAME  → account data
 *   GET /api/v1/feed/user/USERID/?count=N                 → posts (requires user_id)
 */
import type { ScraperProvider } from './types'
import type { ScrapedInstagramAccount, ScrapedInstagramPost } from '@/lib/social-scraper/types'

const SCRAPERAPI_BASE = 'https://api.scraperapi.com'
const IG_BASE = 'https://www.instagram.com'

// ── Raw Instagram response shapes ─────────────────────────────────────────────

interface IgProfileUser {
    id?: string
    username?: string
    full_name?: string
    biography?: string
    profile_pic_url?: string
    follower_count?: number
    following_count?: number
    media_count?: number
    is_verified?: boolean
    is_private?: boolean
}

interface IgWebProfileResponse {
    data?: { user?: IgProfileUser }
    status?: string
}

interface IgMedia {
    id?: string
    pk?: string
    code?: string
    taken_at?: number
    media_type?: number      // 1=photo, 2=video, 8=carousel
    product_type?: string    // 'clips' = Reel
    caption?: { text?: string } | string | null
    like_count?: number
    comment_count?: number
    video_view_count?: number
    video_url?: string
    video_versions?: Array<{ url: string; width: number; height: number }>
    image_versions2?: { candidates?: Array<{ url: string; width: number; height: number }> }
    thumbnail_url?: string
    display_url?: string
    clips_metadata?: { duration?: number }
}

interface IgUserFeedResponse {
    items?: IgMedia[]
    status?: string
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function getKey(): string | undefined {
    return process.env.SCRAPERAPI_KEY
}

function scraperApiUrl(targetUrl: string): string {
    return `${SCRAPERAPI_BASE}/?api_key=${getKey()}&url=${encodeURIComponent(targetUrl)}`
}

/** Default headers that mimic a logged-out browser visiting Instagram */
const IG_HEADERS = {
    'Accept': '*/*',
    'Accept-Language': 'en-US,en;q=0.9',
    'Referer': 'https://www.instagram.com/',
    'x-ig-app-id': '936619743392459',
    'x-requested-with': 'XMLHttpRequest',
}

async function igFetch<T>(path: string): Promise<T | null> {
    const key = getKey()
    if (!key) return null

    try {
        const res = await fetch(scraperApiUrl(`${IG_BASE}${path}`), {
            headers: IG_HEADERS,
            signal: AbortSignal.timeout(20_000),
        })

        if (!res.ok) {
            console.error(`[scraperapi] ${path} → HTTP ${res.status}`)
            return null
        }

        const text = await res.text()
        return JSON.parse(text) as T
    } catch (err) {
        console.error(`[scraperapi] ${path} failed:`, err)
        return null
    }
}

// ── Normalizers ───────────────────────────────────────────────────────────────

function parseProfileUser(u: IgProfileUser, username: string): ScrapedInstagramAccount {
    return {
        id: u.id ?? '',
        username: u.username ?? username,
        display_name: u.full_name ?? username,
        biography: u.biography ?? '',
        thumbnail: u.profile_pic_url ?? '',
        follower_count: u.follower_count ?? 0,
        following_count: u.following_count ?? 0,
        post_count: u.media_count ?? 0,
        is_verified: u.is_verified ?? false,
        is_private: u.is_private ?? false,
        profile_url: `https://instagram.com/${u.username ?? username}`,
    }
}

function captionText(c: IgMedia['caption']): string {
    if (!c) return ''
    if (typeof c === 'string') return c
    return c.text ?? ''
}

function parseMedia(m: IgMedia, username: string): ScrapedInstagramPost {
    const text = captionText(m.caption)
    const hashtags = Array.from(text.matchAll(/#\w+/g)).map(h => h[0].slice(1))
    const id = m.id ?? m.pk ?? m.code ?? String(Date.now())
    const isVideo = m.media_type === 2 || Boolean(m.video_url ?? m.video_versions?.length)
    const isReel = m.product_type === 'clips' || (isVideo && m.clips_metadata != null)
    const thumb = m.thumbnail_url ?? m.display_url ?? m.image_versions2?.candidates?.[0]?.url ?? ''
    const videoUrl = m.video_url ?? m.video_versions?.[0]?.url ?? ''

    return {
        post_id: id,
        shortcode: m.code ?? id,
        username,
        caption: text,
        likes: m.like_count ?? 0,
        comments: m.comment_count ?? 0,
        views: m.video_view_count ?? 0,
        timestamp: m.taken_at ? new Date(m.taken_at * 1000).toISOString() : new Date().toISOString(),
        thumbnail: thumb,
        video_url: videoUrl,
        is_video: isVideo,
        is_reel: isReel,
        duration_seconds: m.clips_metadata?.duration ?? undefined,
        hashtags,
    }
}

// ── Provider ──────────────────────────────────────────────────────────────────

export const scraperApiProvider: ScraperProvider = {
    id: 'scraperapi',
    name: 'ScraperAPI Instagram',
    get monthlyLimit() {
        return parseInt(process.env.SCRAPERAPI_MONTHLY_LIMIT ?? '1000')
    },
    priority: 3,

    isAvailable(): boolean {
        return Boolean(process.env.SCRAPERAPI_KEY)
    },

    async getAccountData(username: string): Promise<ScrapedInstagramAccount | null> {
        const clean = username.replace(/^@/, '').toLowerCase()
        const data = await igFetch<IgWebProfileResponse>(
            `/api/v1/users/web_profile_info/?username=${encodeURIComponent(clean)}`
        )
        const user = data?.data?.user
        if (!user || user.is_private) return null
        return parseProfileUser(user, clean)
    },

    async getPosts(username: string, limit = 30): Promise<ScrapedInstagramPost[]> {
        const clean = username.replace(/^@/, '').toLowerCase()

        // First get the user ID (needed for the feed endpoint)
        const profileData = await igFetch<IgWebProfileResponse>(
            `/api/v1/users/web_profile_info/?username=${encodeURIComponent(clean)}`
        )
        const userId = profileData?.data?.user?.id
        if (!userId) return []

        const data = await igFetch<IgUserFeedResponse>(
            `/api/v1/feed/user/${userId}/?count=${Math.min(limit, 50)}`
        )
        if (!data?.items?.length) return []

        return data.items.slice(0, limit).map(m => parseMedia(m, clean))
    },

    async getPostDetails(postId: string): Promise<ScrapedInstagramPost | null> {
        const data = await igFetch<{ items?: IgMedia[] }>(
            `/api/v1/media/${postId}/info/`
        )
        if (!data?.items?.length) return null
        return parseMedia(data.items[0], '')
    },
}
