/**
 * Provider Manager — orchestrates all scraper providers.
 *
 * Responsibilities:
 *  1. Priority ordering (lower priority number = tried first)
 *  2. Availability check (env key present + not over monthly limit)
 *  3. Per-provider rate limiting (min delay between calls)
 *  4. Automatic fallback when a provider fails or returns no data
 *  5. Usage tracking across the request lifecycle
 *
 * The fallback provider (demo data) is always last and always succeeds,
 * so callers are guaranteed a non-null result.
 */
import type { ScraperProvider, ProviderStats } from './types'
import type { ScrapedInstagramAccount, ScrapedInstagramPost } from '@/lib/social-scraper/types'
import { rapidApiProvider } from './rapidapi-provider'
import { apifyProvider } from './apify-provider'
import { scraperApiProvider } from './scraperapi-provider'
import { fallbackProvider } from './fallback-provider'
import { trackRequest, isOverLimit, getStats } from './usage-tracker'

// ── Registry ──────────────────────────────────────────────────────────────────

const ALL_PROVIDERS: ScraperProvider[] = [
    rapidApiProvider,
    apifyProvider,
    scraperApiProvider,
    fallbackProvider, // Must be last
]

// ── Rate limiting ─────────────────────────────────────────────────────────────

/** Minimum ms between consecutive calls to the same provider */
const MIN_DELAY_MS: Record<string, number> = {
    rapidapi: 1200,
    apify: 500,
    scraperapi: 300,
    fallback: 0,
}

const lastCallTime = new Map<string, number>()

async function throttle(providerId: string): Promise<void> {
    const delay = MIN_DELAY_MS[providerId] ?? 500
    const last = lastCallTime.get(providerId) ?? 0
    const wait = delay - (Date.now() - last)
    if (wait > 0) await new Promise<void>(r => setTimeout(r, wait))
    lastCallTime.set(providerId, Date.now())
}

// ── Routing ───────────────────────────────────────────────────────────────────

/**
 * Returns providers available for this request, in priority order.
 * A provider is available if:
 *   - It has the required env var configured
 *   - Its monthly request count hasn't hit the limit (0 = unlimited)
 */
function getActiveProviders(): ScraperProvider[] {
    return ALL_PROVIDERS
        .filter(p => {
            if (!p.isAvailable()) return false
            if (p.id === 'fallback') return true
            return !isOverLimit(p.id, p.monthlyLimit)
        })
        .sort((a, b) => a.priority - b.priority)
}

// ── Manager ───────────────────────────────────────────────────────────────────

export interface AccountResult {
    account: ScrapedInstagramAccount
    providerId: string
    is_demo: boolean
}

export interface PostsResult {
    posts: ScrapedInstagramPost[]
    providerId: string
    is_demo: boolean
}

export interface PostDetailResult {
    post: ScrapedInstagramPost | null
    providerId: string
}

class ProviderManager {
    /**
     * Fetches Instagram account data.
     * Tries each provider in order; returns demo data only as last resort.
     */
    async getAccountData(username: string): Promise<AccountResult> {
        const providers = getActiveProviders()

        for (const provider of providers) {
            if (provider.id !== 'fallback') await throttle(provider.id)
            try {
                const account = await provider.getAccountData(username)
                if (account) {
                    if (provider.id !== 'fallback') trackRequest(provider.id)
                    return { account, providerId: provider.id, is_demo: provider.id === 'fallback' }
                }
            } catch (err) {
                console.error(`[scraper/${provider.id}] getAccountData error:`, err)
            }
        }

        // Guaranteed non-null — fallback always succeeds
        const account = await fallbackProvider.getAccountData(username) as ScrapedInstagramAccount
        return { account, providerId: 'fallback', is_demo: true }
    }

    /**
     * Fetches recent posts for an Instagram account.
     * Tries each provider in order; returns demo posts only as last resort.
     */
    async getPosts(username: string, limit = 30): Promise<PostsResult> {
        const providers = getActiveProviders()

        for (const provider of providers) {
            if (provider.id !== 'fallback') await throttle(provider.id)
            try {
                const posts = await provider.getPosts(username, limit)
                if (posts.length > 0) {
                    if (provider.id !== 'fallback') trackRequest(provider.id)
                    return { posts, providerId: provider.id, is_demo: provider.id === 'fallback' }
                }
            } catch (err) {
                console.error(`[scraper/${provider.id}] getPosts error:`, err)
            }
        }

        const posts = await fallbackProvider.getPosts(username, limit)
        return { posts, providerId: 'fallback', is_demo: true }
    }

    /**
     * Fetches details for a single post.
     * Skips fallback since post IDs are provider-specific.
     */
    async getPostDetails(postId: string): Promise<PostDetailResult> {
        const providers = getActiveProviders().filter(p => p.id !== 'fallback')

        for (const provider of providers) {
            await throttle(provider.id)
            try {
                const post = await provider.getPostDetails(postId)
                if (post) {
                    trackRequest(provider.id)
                    return { post, providerId: provider.id }
                }
            } catch (err) {
                console.error(`[scraper/${provider.id}] getPostDetails error:`, err)
            }
        }

        // Try fallback with the post ID (works if it's a demo library ID)
        const post = await fallbackProvider.getPostDetails(postId)
        return { post, providerId: 'fallback' }
    }

    // ── Status / diagnostics ───────────────────────────────────────────────────

    /** True if at least one real provider (not fallback) is configured */
    hasActiveProviders(): boolean {
        return ALL_PROVIDERS
            .filter(p => p.id !== 'fallback')
            .some(p => p.isAvailable() && !isOverLimit(p.id, p.monthlyLimit))
    }

    /** Usage stats for all providers (for admin/debug endpoints) */
    getStats(): ProviderStats[] {
        return ALL_PROVIDERS.map(p =>
            getStats(p.id, p.name, p.monthlyLimit, p.isAvailable())
        )
    }

    /** Which providers are configured, available, and within limits */
    getProviderStatus(): Array<{
        id: string
        name: string
        configured: boolean
        withinLimit: boolean
        priority: number
    }> {
        return ALL_PROVIDERS.map(p => ({
            id: p.id,
            name: p.name,
            configured: p.isAvailable(),
            withinLimit: p.id === 'fallback' || !isOverLimit(p.id, p.monthlyLimit),
            priority: p.priority,
        }))
    }
}

export const providerManager = new ProviderManager()
