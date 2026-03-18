/**
 * RapidAPI TikTok Scraper provider.
 *
 * Uses the same RAPIDAPI_KEY as the Instagram providers.
 * Tries multiple TikTok hosts in sequence until one succeeds.
 *
 * Required env var:
 *   RAPIDAPI_KEY                    — your RapidAPI API key (shared with Instagram providers)
 *
 * Optional env vars:
 *   TIKTOK_RAPIDAPI_HOSTS           — comma-separated TikTok hosts to try (in priority order)
 *                                     If not set, uses all known TikTok hosts from RAPIDAPI_HOSTS,
 *                                     or falls back to the two default TikTok hosts.
 *   TIKTOK_RAPIDAPI_MONTHLY_LIMIT   — total monthly limit across TikTok hosts (default: 200)
 *
 * Known hosts:
 *   tiktok-api-fast-reliable-data-scraper.p.rapidapi.com
 *     Profile: GET /user/USERNAME/info
 *     Feed:    GET /user/USERNAME/feed
 *
 *   tiktok-scrapper-videos-music-challenges-downloader.p.rapidapi.com
 *     Profile: GET /user/USERNAME/info
 *     Feed:    GET /user/USERNAME/videos
 */
import type { ScraperProvider } from './types'
import type { ScrapedInstagramAccount, ScrapedInstagramPost } from '@/lib/social-scraper/types'
import type { TikTokFeedResponse, TikTokUserResponse } from '@/lib/social-scraper/tiktok/types'
import {
    normalizeTikTokAccount,
    normalizeTikTokPosts,
    hasTikTokMore,
    getTikTokCursor,
} from '@/lib/social-scraper/tiktok/normalize'

// ── Known TikTok hosts ────────────────────────────────────────────────────────

const KNOWN_TIKTOK_HOSTS = [
    'tiktok-api-fast-reliable-data-scraper.p.rapidapi.com',
    'tiktok-scrapper-videos-music-challenges-downloader.p.rapidapi.com',
]

interface TikTokHostAdapter {
    profilePath(username: string): string
    feedPath(username: string, cursor?: string): string
}

const HOST_ADAPTERS: Record<string, TikTokHostAdapter> = {
    'tiktok-api-fast-reliable-data-scraper.p.rapidapi.com': {
        profilePath: u => `/user/${encodeURIComponent(u)}/info`,
        feedPath:    (u, c) => `/user/${encodeURIComponent(u)}/feed${c ? `?cursor=${c}` : ''}`,
    },
    'tiktok-scrapper-videos-music-challenges-downloader.p.rapidapi.com': {
        profilePath: u => `/user/${encodeURIComponent(u)}/info`,
        feedPath:    (u, c) => `/user/${encodeURIComponent(u)}/videos${c ? `?cursor=${c}` : ''}`,
    },
}

const DEFAULT_TIKTOK_ADAPTER: TikTokHostAdapter = {
    profilePath: u => `/user/${encodeURIComponent(u)}/info`,
    feedPath:    (u, c) => `/user/${encodeURIComponent(u)}/feed${c ? `?cursor=${c}` : ''}`,
}

function adapterFor(host: string): TikTokHostAdapter {
    return HOST_ADAPTERS[host] ?? DEFAULT_TIKTOK_ADAPTER
}

// ── HTTP helpers ─────────────────────────────────────────────────────────────

const DELAY_MS = 500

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

// ── Host list resolution ─────────────────────────────────────────────────────

function getActiveHosts(): string[] {
    // Explicit TikTok-only env var takes priority
    const custom = process.env.TIKTOK_RAPIDAPI_HOSTS
    if (custom) return custom.split(',').map(h => h.trim()).filter(Boolean)

    // Extract TikTok hosts from the shared RAPIDAPI_HOSTS list
    const shared = process.env.RAPIDAPI_HOSTS
    if (shared) {
        const fromShared = shared
            .split(',')
            .map(h => h.trim())
            .filter(h => KNOWN_TIKTOK_HOSTS.includes(h))
        if (fromShared.length) return fromShared
    }

    // Default: all known TikTok hosts
    return KNOWN_TIKTOK_HOSTS
}

// ── Core fetch logic ─────────────────────────────────────────────────────────

async function fetchTikTokProfile(username: string): Promise<ScrapedInstagramAccount | null> {
    for (const host of getActiveHosts()) {
        const adapter = adapterFor(host)
        try {
            const res = await fetchWithRetry(
                `https://${host}${adapter.profilePath(username)}`,
                { method: 'GET', headers: buildHeaders(host), next: { revalidate: 3600 } }
            )
            if (!res.ok) {
                if (res.status !== 404) console.warn(`[tiktok/${host}] profile ${res.status} — trying next`)
                continue
            }
            const data = (await res.json()) as TikTokUserResponse
            const account = normalizeTikTokAccount(data, username)
            if (account.username || account.follower_count > 0) return account
            console.warn(`[tiktok/${host}] profile empty after normalize — trying next`)
        } catch (err) {
            console.warn(`[tiktok/${host}] profile error:`, (err as Error).message, '— trying next')
        }
    }
    return null
}

async function fetchTikTokPosts(username: string, limit: number): Promise<ScrapedInstagramPost[]> {
    for (const host of getActiveHosts()) {
        const adapter = adapterFor(host)
        try {
            const res = await fetchWithRetry(
                `https://${host}${adapter.feedPath(username)}`,
                { method: 'GET', headers: buildHeaders(host), next: { revalidate: 1800 } }
            )
            if (!res.ok) {
                console.warn(`[tiktok/${host}] feed ${res.status} — trying next`)
                continue
            }
            const data = (await res.json()) as TikTokFeedResponse
            const posts = normalizeTikTokPosts(data, username)

            if (posts.length > 0) {
                // Paginate if available
                const cursor = getTikTokCursor(data)
                if (posts.length < limit && hasTikTokMore(data) && cursor) {
                    await sleep(DELAY_MS)
                    const res2 = await fetchWithRetry(
                        `https://${host}${adapter.feedPath(username, cursor)}`,
                        { method: 'GET', headers: buildHeaders(host) }
                    )
                    if (res2.ok) {
                        const page2 = (await res2.json()) as TikTokFeedResponse
                        posts.push(...normalizeTikTokPosts(page2, username))
                    }
                }
                return posts.slice(0, limit)
            }
            console.warn(`[tiktok/${host}] feed returned empty — trying next`)
        } catch (err) {
            console.warn(`[tiktok/${host}] feed error:`, (err as Error).message, '— trying next')
        }
    }
    return []
}

// ── Provider export ───────────────────────────────────────────────────────────

export const tiktokRapidApiProvider: ScraperProvider = {
    id: 'tiktok-rapidapi',
    name: 'RapidAPI TikTok Scrapers',

    get monthlyLimit() {
        return parseInt(process.env.TIKTOK_RAPIDAPI_MONTHLY_LIMIT ?? '200')
    },

    priority: 1,

    isAvailable(): boolean {
        return Boolean(process.env.RAPIDAPI_KEY)
    },

    async getAccountData(username: string): Promise<ScrapedInstagramAccount | null> {
        return fetchTikTokProfile(username.replace(/^@/, '').toLowerCase())
    },

    async getPosts(username: string, limit = 30): Promise<ScrapedInstagramPost[]> {
        return fetchTikTokPosts(username.replace(/^@/, '').toLowerCase(), limit)
    },

    async getPostDetails(_postId: string): Promise<ScrapedInstagramPost | null> {
        return null
    },
}
