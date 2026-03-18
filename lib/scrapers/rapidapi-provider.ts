/**
 * RapidAPI Instagram Scraper provider — multi-host edition.
 *
 * Single RAPIDAPI_KEY supports multiple Instagram scraper subscriptions on RapidAPI.
 * Hosts that expose standard username-based endpoints are tried in sequence.
 * Hosts that require a numeric userId are also supported: the userId is resolved
 * transparently via instagram-public-bulk-scraper and cached for the process lifetime.
 *
 * Required env var:
 *   RAPIDAPI_KEY               — your RapidAPI API key
 *
 * Optional env vars:
 *   RAPIDAPI_HOSTS             — comma-separated list of RapidAPI host names to try (in priority order)
 *   RAPIDAPI_INSTAGRAM_HOST    — single-host override (backward compat, used if RAPIDAPI_HOSTS not set)
 *   RAPIDAPI_MONTHLY_LIMIT     — total monthly request limit across all hosts (default: 100)
 *
 * Supported hosts:
 *   USERNAME-BASED (no extra lookup needed):
 *     instagram-scraper-api2.p.rapidapi.com
 *     instagram360.p.rapidapi.com
 *     instagram-scraper-20251.p.rapidapi.com
 *     instagram-scraper-api-stories-reels-va-post.p.rapidapi.com
 *     instagram-scraper21.p.rapidapi.com
 *     instagram-api-fast-reliable-data-scraper.p.rapidapi.com
 *
 *   USERID-BASED (transparent userId lookup via instagram-public-bulk-scraper):
 *     instagram191.p.rapidapi.com
 *     instagram-scraper2.p.rapidapi.com
 *
 *   LOOKUP UTILITY (used internally for userId resolution, not a data source):
 *     instagram-public-bulk-scraper.p.rapidapi.com
 *
 * TikTok hosts are silently ignored here — see tiktok-rapidapi-provider.ts.
 */
import type { ScraperProvider } from './types'
import type { ScrapedInstagramAccount, ScrapedInstagramPost } from '@/lib/social-scraper/types'
import type { RapidAPIUserInfo, RapidAPIPostsResponse } from '@/lib/social-scraper/types'
import { normalizeAccount, normalizePosts } from '@/lib/social-scraper/instagram/normalize'

// ── Constants ─────────────────────────────────────────────────────────────────

const DELAY_MS = 1200
const enc = (s: string) => encodeURIComponent(s)

const TIKTOK_HOSTS = new Set([
    'tiktok-api-fast-reliable-data-scraper.p.rapidapi.com',
    'tiktok-scrapper-videos-music-challenges-downloader.p.rapidapi.com',
])

/**
 * Utility host used only for username → userId lookup.
 * Excluded from the data-fetching host loop.
 */
const USERID_LOOKUP_HOST = 'instagram-public-bulk-scraper.p.rapidapi.com'

// ── Host adapters ─────────────────────────────────────────────────────────────

/** Endpoint takes a username string directly. */
interface UsernameAdapter {
    requiresUserId?: false
    profilePath(username: string): string
    postsPath(username: string, cursor?: string): string
    nextCursor?(data: unknown): string | undefined
    hasMore?(data: unknown): boolean
}

/** Endpoint requires a numeric userId (resolved transparently). */
interface UserIdAdapter {
    requiresUserId: true
    profilePathById(userId: string): string
    postsPathById(userId: string, count?: number): string
}

type HostAdapter = UsernameAdapter | UserIdAdapter

const DEFAULT_ADAPTER: UsernameAdapter = {
    profilePath: u => `/v1/info?username=${enc(u)}`,
    postsPath: (u, c) => `/v1/posts?username_or_id_or_url=${enc(u)}${c ? `&max_id=${c}` : ''}`,
    nextCursor: (d: unknown) => (d as any)?.data?.next_max_id,
    hasMore: (d: unknown) => Boolean((d as any)?.data?.more_available),
}

const HOST_ADAPTERS: Record<string, HostAdapter> = {
    // ── Username-based ────────────────────────────────────────────────────────
    'instagram-scraper-api2.p.rapidapi.com':                DEFAULT_ADAPTER,
    'instagram-api-fast-reliable-data-scraper.p.rapidapi.com': DEFAULT_ADAPTER,

    'instagram360.p.rapidapi.com': {
        profilePath: u => `/userinfo/?username_or_id=${enc(u)}`,
        postsPath:   u => `/posts/?username_or_id=${enc(u)}`,
    },
    'instagram-scraper-20251.p.rapidapi.com': {
        profilePath: u => `/userinfo/?username_or_id=${enc(u)}`,
        postsPath:   u => `/posts/?username_or_id=${enc(u)}`,
    },
    'instagram-scraper-api-stories-reels-va-post.p.rapidapi.com': {
        profilePath: u => `/?Userinfo=${enc(u)}`,
        postsPath:   u => `/?Posts=${enc(u)}`,
    },
    'instagram-scraper21.p.rapidapi.com': {
        profilePath: u => `/api/v1/info?username=${enc(u)}`,
        postsPath:   u => `/api/v1/posts?username=${enc(u)}`,
    },

    // ── UserId-based (username resolved transparently) ────────────────────────
    'instagram191.p.rapidapi.com': {
        requiresUserId: true,
        profilePathById: id => `/v2/user/info/?user_id=${enc(id)}`,
        postsPathById:   (id, n = 30) => `/v2/user/posts/?user_id=${enc(id)}&count=${n}`,
    },
    'instagram-scraper2.p.rapidapi.com': {
        requiresUserId: true,
        profilePathById: id => `/userinfo?user_id=${enc(id)}`,
        postsPathById:   id => `/user_posts?user_id=${enc(id)}`,
    },
}

function adapterFor(host: string): HostAdapter {
    return HOST_ADAPTERS[host] ?? DEFAULT_ADAPTER
}

// ── HTTP helpers ─────────────────────────────────────────────────────────────

function buildHeaders(host: string): Record<string, string> {
    return {
        'X-RapidAPI-Key': process.env.RAPIDAPI_KEY ?? '',
        'X-RapidAPI-Host': host,
        'Accept': 'application/json',
    }
}

async function sleep(ms: number): Promise<void> {
    return new Promise(r => setTimeout(r, ms))
}

async function fetchWithRetry(url: string, init: RequestInit, retries = 2): Promise<Response> {
    for (let attempt = 0; attempt <= retries; attempt++) {
        const res = await fetch(url, init)
        if (res.ok || (res.status >= 400 && res.status < 500 && res.status !== 429)) return res
        if (attempt < retries) await sleep(Math.pow(2, attempt) * DELAY_MS)
        else return res
    }
    throw new Error('Fetch failed after retries')
}

// ── Transparent userId resolution ─────────────────────────────────────────────

/** Module-level cache: username → Instagram numeric userId */
const userIdCache = new Map<string, string>()

/**
 * Resolves an Instagram username to its numeric userId.
 * Uses instagram-public-bulk-scraper as the lookup backend.
 * Results are cached for the process lifetime (no DB needed).
 */
async function resolveUserId(username: string): Promise<string | null> {
    if (userIdCache.has(username)) return userIdCache.get(username)!

    const key = process.env.RAPIDAPI_KEY
    if (!key) return null

    try {
        const res = await fetchWithRetry(
            `https://${USERID_LOOKUP_HOST}/v1/username_to_id?username=${enc(username)}`,
            { method: 'GET', headers: buildHeaders(USERID_LOOKUP_HOST) }
        )
        if (!res.ok) return null

        const data = await res.json()
        // Response formats: "123" | 123 | { id: "123" } | { user_id: "123" } | { pk: "123" }
        const userId =
            typeof data === 'string' ? data :
            typeof data === 'number' ? String(data) :
            data?.id ?? data?.user_id ?? data?.pk ?? data?.userId

        if (userId) {
            userIdCache.set(username, String(userId))
            return String(userId)
        }
    } catch (err) {
        console.warn('[rapidapi/lookup] resolveUserId error:', (err as Error).message)
    }
    return null
}

// ── Host list resolution ─────────────────────────────────────────────────────

/**
 * Returns the ordered list of Instagram hosts to try.
 * TikTok hosts and the lookup-only utility host are excluded.
 */
function getActiveHosts(): string[] {
    const multi = process.env.RAPIDAPI_HOSTS
    let hosts: string[]

    if (multi) {
        hosts = multi.split(',').map(h => h.trim()).filter(Boolean)
    } else {
        hosts = [process.env.RAPIDAPI_INSTAGRAM_HOST ?? 'instagram-scraper-api2.p.rapidapi.com']
    }

    return hosts.filter(h => !TIKTOK_HOSTS.has(h) && h !== USERID_LOOKUP_HOST)
}

// ── Core fetch logic ─────────────────────────────────────────────────────────

async function fetchProfileFromAnyHost(username: string): Promise<ScrapedInstagramAccount | null> {
    for (const host of getActiveHosts()) {
        const adapter = adapterFor(host)
        try {
            let url: string

            if (adapter.requiresUserId) {
                const userId = await resolveUserId(username)
                if (!userId) {
                    console.warn(`[rapidapi/${host}] could not resolve userId for @${username} — skipping`)
                    continue
                }
                url = `https://${host}${adapter.profilePathById(userId)}`
            } else {
                url = `https://${host}${adapter.profilePath(username)}`
            }

            const res = await fetchWithRetry(url, {
                method: 'GET',
                headers: buildHeaders(host),
                next: { revalidate: 3600 },
            })

            if (!res.ok) {
                if (res.status !== 404) console.warn(`[rapidapi/${host}] profile ${res.status} — trying next`)
                continue
            }

            const data = (await res.json()) as RapidAPIUserInfo
            const account = normalizeAccount(data, username)
            if (account.username || account.follower_count > 0) return account
            console.warn(`[rapidapi/${host}] profile empty after normalize — trying next`)
        } catch (err) {
            console.warn(`[rapidapi/${host}] profile error:`, (err as Error).message, '— trying next')
        }
    }
    return null
}

async function fetchPostsFromAnyHost(username: string, limit: number): Promise<ScrapedInstagramPost[]> {
    for (const host of getActiveHosts()) {
        const adapter = adapterFor(host)
        try {
            let url: string

            if (adapter.requiresUserId) {
                const userId = await resolveUserId(username)
                if (!userId) {
                    console.warn(`[rapidapi/${host}] could not resolve userId for @${username} — skipping`)
                    continue
                }
                url = `https://${host}${adapter.postsPathById(userId, limit)}`
            } else {
                url = `https://${host}${adapter.postsPath(username)}`
            }

            const res = await fetchWithRetry(url, {
                method: 'GET',
                headers: buildHeaders(host),
                next: { revalidate: 1800 },
            })

            if (!res.ok) {
                console.warn(`[rapidapi/${host}] posts ${res.status} — trying next`)
                continue
            }

            const data = (await res.json()) as RapidAPIPostsResponse
            const posts = normalizePosts(data, username)

            if (posts.length > 0) {
                // Paginate if supported by this adapter
                if (!adapter.requiresUserId) {
                    const cursor = adapter.nextCursor?.(data)
                    if (posts.length < limit && adapter.hasMore?.(data) && cursor) {
                        await sleep(DELAY_MS)
                        const res2 = await fetchWithRetry(
                            `https://${host}${adapter.postsPath(username, cursor)}`,
                            { method: 'GET', headers: buildHeaders(host) }
                        )
                        if (res2.ok) {
                            const page2 = (await res2.json()) as RapidAPIPostsResponse
                            posts.push(...normalizePosts(page2, username))
                        }
                    }
                }
                return posts.slice(0, limit)
            }

            console.warn(`[rapidapi/${host}] posts returned empty — trying next`)
        } catch (err) {
            console.warn(`[rapidapi/${host}] posts error:`, (err as Error).message, '— trying next')
        }
    }
    return []
}

// ── Provider export ───────────────────────────────────────────────────────────

export const rapidApiProvider: ScraperProvider = {
    id: 'rapidapi',
    name: 'RapidAPI Instagram Scrapers',

    get monthlyLimit() {
        return parseInt(process.env.RAPIDAPI_MONTHLY_LIMIT ?? '100')
    },

    priority: 1,

    isAvailable(): boolean {
        return Boolean(process.env.RAPIDAPI_KEY)
    },

    async getAccountData(username: string): Promise<ScrapedInstagramAccount | null> {
        return fetchProfileFromAnyHost(username.replace(/^@/, '').toLowerCase())
    },

    async getPosts(username: string, limit = 30): Promise<ScrapedInstagramPost[]> {
        return fetchPostsFromAnyHost(username.replace(/^@/, '').toLowerCase(), limit)
    },

    async getPostDetails(_postId: string): Promise<ScrapedInstagramPost | null> {
        return null
    },
}
