/**
 * Instagram data fetcher via RapidAPI.
 *
 * Provider: instagram-scraper-api2.p.rapidapi.com
 * Docs: https://rapidapi.com/heymarta/api/instagram-scraper-api2
 *
 * Required env var: RAPIDAPI_KEY
 * Optional env var: RAPIDAPI_INSTAGRAM_HOST (default: instagram-scraper-api2.p.rapidapi.com)
 *
 * The host can be swapped to any compatible RapidAPI Instagram provider that
 * supports the same endpoint paths (/v1/info, /v1/posts).
 */
import type { RapidAPIUserInfo, RapidAPIPostsResponse } from '../types'
import type { ScrapedInstagramAccount, ScrapedInstagramPost } from '../types'
import { normalizeAccount, normalizePosts } from './normalize'

const DEFAULT_HOST = 'instagram-scraper-api2.p.rapidapi.com'

function getHeaders(): Record<string, string> {
    const key = process.env.RAPIDAPI_KEY
    const host = process.env.RAPIDAPI_INSTAGRAM_HOST ?? DEFAULT_HOST
    if (!key) throw new Error('RAPIDAPI_KEY is not set')
    return {
        'X-RapidAPI-Key': key,
        'X-RapidAPI-Host': host,
        'Accept': 'application/json',
    }
}

function apiUrl(path: string): string {
    const host = process.env.RAPIDAPI_INSTAGRAM_HOST ?? DEFAULT_HOST
    return `https://${host}${path}`
}

/** Throttle: minimum ms between consecutive requests to the same endpoint */
const DELAY_MS = 1200

async function delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
}

/** Exponential backoff retry for transient errors */
async function fetchWithRetry(
    url: string,
    options: RequestInit,
    retries = 2
): Promise<Response> {
    for (let attempt = 0; attempt <= retries; attempt++) {
        const res = await fetch(url, options)

        // Success or client error (4xx) — don't retry
        if (res.ok || (res.status >= 400 && res.status < 500 && res.status !== 429)) {
            return res
        }

        // Rate-limited (429) or server error — wait and retry
        if (attempt < retries) {
            const backoff = Math.pow(2, attempt) * DELAY_MS
            await delay(backoff)
        } else {
            return res
        }
    }
    throw new Error('Fetch failed after retries')
}

/**
 * Fetches the public Instagram profile for a username.
 * Returns null if the account is private, not found, or the API call fails.
 */
export async function fetchInstagramProfile(
    username: string
): Promise<ScrapedInstagramAccount | null> {
    const clean = username.replace(/^@/, '').toLowerCase()

    try {
        const res = await fetchWithRetry(
            apiUrl(`/v1/info?username=${encodeURIComponent(clean)}`),
            {
                method: 'GET',
                headers: getHeaders(),
                // Cache profile data for 1 hour
                next: { revalidate: 3600 },
            }
        )

        if (!res.ok) {
            if (res.status === 404) return null
            const text = await res.text().catch(() => '')
            console.error(`[instagram/rapidapi] profile error ${res.status}: ${text}`)
            return null
        }

        const data = (await res.json()) as RapidAPIUserInfo
        return normalizeAccount(data, clean)
    } catch (err) {
        console.error('[instagram/rapidapi] fetchProfile error:', err)
        return null
    }
}

/**
 * Fetches recent posts for a public Instagram account.
 * Returns up to `limit` posts (API max is typically 12–50 per request).
 */
export async function fetchInstagramPosts(
    username: string,
    limit = 30
): Promise<ScrapedInstagramPost[]> {
    const clean = username.replace(/^@/, '').toLowerCase()
    const all: ScrapedInstagramPost[] = []

    try {
        // First page
        let res = await fetchWithRetry(
            apiUrl(`/v1/posts?username_or_id_or_url=${encodeURIComponent(clean)}`),
            {
                method: 'GET',
                headers: getHeaders(),
                next: { revalidate: 1800 },
            }
        )

        if (!res.ok) {
            console.error(`[instagram/rapidapi] posts error ${res.status}`)
            return []
        }

        const data = (await res.json()) as RapidAPIPostsResponse
        const batch = normalizePosts(data, clean)
        all.push(...batch)

        // Paginate if needed and available
        const nextCursor = data.data?.next_max_id
        if (all.length < limit && data.data?.more_available && nextCursor) {
            await delay(DELAY_MS)
            res = await fetchWithRetry(
                apiUrl(`/v1/posts?username_or_id_or_url=${encodeURIComponent(clean)}&max_id=${nextCursor}`),
                { method: 'GET', headers: getHeaders() }
            )
            if (res.ok) {
                const page2 = (await res.json()) as RapidAPIPostsResponse
                all.push(...normalizePosts(page2, clean))
            }
        }
    } catch (err) {
        console.error('[instagram/rapidapi] fetchPosts error:', err)
    }

    return all.slice(0, limit)
}
