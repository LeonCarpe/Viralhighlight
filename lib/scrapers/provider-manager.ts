/**
 * Provider Manager — orchestrates all scraper providers.
 *
 * Strict mode (DEMO_MODE=false, default — production):
 *   Real providers tried in priority order.
 *   If all fail → returns { account: null } / { posts: [] }.
 *   Demo data is NEVER injected silently.
 *
 * Demo mode (DEMO_MODE=true):
 *   Same priority. If all real providers fail → demo library fallback.
 *   Use only for local dev, Vercel previews, and marketing demos.
 */
import type { ScraperProvider, ProviderStats } from './types'
import type { ScrapedInstagramAccount, ScrapedInstagramPost } from '@/lib/social-scraper/types'
import { rapidApiProvider } from './rapidapi-provider'
import { apifyProvider } from './apify-provider'
import { scraperApiProvider } from './scraperapi-provider'
import { fallbackProvider } from './fallback-provider'
import {
    trackRequest, trackFailure, trackInvalidData,
    isOverLimit, isProviderUnreliable, getStats,
} from './usage-tracker'
import { isDemoMode } from '@/lib/demo-mode'
import type { DataConfidence } from '@/lib/data-validation'
import { validateAccount, validateAndFilterPosts, mergeConfidence } from '@/lib/data-validation'

// ── Registry ──────────────────────────────────────────────────────────────────

const REAL_PROVIDERS: ScraperProvider[] = [
    rapidApiProvider,
    apifyProvider,
    scraperApiProvider,
]

const ALL_PROVIDERS: ScraperProvider[] = [...REAL_PROVIDERS, fallbackProvider]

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

/** Real providers that are configured, within their monthly limit, and not flagged as unreliable */
function getActiveRealProviders(): ScraperProvider[] {
    return REAL_PROVIDERS
        .filter(p => p.isAvailable() && !isOverLimit(p.id, p.monthlyLimit) && !isProviderUnreliable(p.id))
        .sort((a, b) => a.priority - b.priority)
}

// ── Manager ───────────────────────────────────────────────────────────────────

export interface AccountResult {
    /** null when all real providers failed and DEMO_MODE is false */
    account: ScrapedInstagramAccount | null
    providerId: string
    is_demo: boolean
    confidence: DataConfidence
}

export interface PostsResult {
    posts: ScrapedInstagramPost[]
    providerId: string
    is_demo: boolean
    confidence: DataConfidence
}

export interface PostDetailResult {
    post: ScrapedInstagramPost | null
    providerId: string
}

class ProviderManager {
    async getAccountData(username: string): Promise<AccountResult> {
        const failures: string[] = []

        for (const provider of getActiveRealProviders()) {
            await throttle(provider.id)
            try {
                const account = await provider.getAccountData(username)
                if (!account) {
                    failures.push(`${provider.id}: empty response`)
                    trackFailure(provider.id)
                    continue
                }

                const validation = validateAccount(account, username)
                if (!validation.valid) {
                    const reason = validation.warnings.join('; ')
                    failures.push(`${provider.id}: validation failed — ${reason}`)
                    trackInvalidData(provider.id)
                    console.warn(`[scraper/${provider.id}] account @${username} failed validation: ${reason} — retrying next provider`)
                    continue
                }

                trackRequest(provider.id)
                if (validation.warnings.length) {
                    console.info(`[scraper] account @${username} → ${provider.id} ✓ (confidence: ${validation.confidence}, warnings: ${validation.warnings.join('; ')})`)
                } else {
                    console.info(`[scraper] account @${username} → ${provider.id} ✓`)
                }
                return { account, providerId: provider.id, is_demo: false, confidence: validation.confidence }
            } catch (err) {
                const reason = err instanceof Error ? err.message : String(err)
                failures.push(`${provider.id}: ${reason}`)
                trackFailure(provider.id)
                console.error(`[scraper/${provider.id}] getAccountData @${username}:`, reason)
            }
        }

        if (!isDemoMode()) {
            console.warn(`[scraper] getAccountData @${username} — all providers failed (strict). ${failures.join(' | ') || 'No providers configured.'}`)
            return { account: null, providerId: 'none', is_demo: false, confidence: 'LOW' }
        }

        console.info(`[scraper] getAccountData @${username} — demo fallback (DEMO_MODE=true)`)
        const account = await fallbackProvider.getAccountData(username) as ScrapedInstagramAccount
        return { account, providerId: 'fallback', is_demo: true, confidence: 'HIGH' }
    }

    async getPosts(username: string, limit = 30): Promise<PostsResult> {
        const failures: string[] = []

        for (const provider of getActiveRealProviders()) {
            await throttle(provider.id)
            try {
                const rawPosts = await provider.getPosts(username, limit)
                if (!rawPosts.length) {
                    failures.push(`${provider.id}: 0 posts`)
                    trackFailure(provider.id)
                    continue
                }

                const validation = validateAndFilterPosts(rawPosts, username)
                if (!validation.posts.length) {
                    const reason = validation.warnings.join('; ')
                    failures.push(`${provider.id}: all posts removed by validation — ${reason}`)
                    trackInvalidData(provider.id)
                    console.warn(`[scraper/${provider.id}] posts @${username} — all removed by validation: ${reason} — retrying next provider`)
                    continue
                }

                trackRequest(provider.id)
                if (validation.warnings.length) {
                    console.info(`[scraper] posts @${username} (${validation.posts.length}/${rawPosts.length}) → ${provider.id} ✓ (confidence: ${validation.confidence}, warnings: ${validation.warnings.join('; ')})`)
                } else {
                    console.info(`[scraper] posts @${username} (${validation.posts.length}) → ${provider.id} ✓`)
                }
                return { posts: validation.posts, providerId: provider.id, is_demo: false, confidence: validation.confidence }
            } catch (err) {
                const reason = err instanceof Error ? err.message : String(err)
                failures.push(`${provider.id}: ${reason}`)
                trackFailure(provider.id)
                console.error(`[scraper/${provider.id}] getPosts @${username}:`, reason)
            }
        }

        if (!isDemoMode()) {
            console.warn(`[scraper] getPosts @${username} — all providers failed (strict). ${failures.join(' | ') || 'No providers configured.'}`)
            return { posts: [], providerId: 'none', is_demo: false, confidence: 'LOW' }
        }

        console.info(`[scraper] getPosts @${username} — demo fallback (DEMO_MODE=true)`)
        const posts = await fallbackProvider.getPosts(username, limit)
        return { posts, providerId: 'fallback', is_demo: true, confidence: 'HIGH' }
    }

    async getPostDetails(postId: string): Promise<PostDetailResult> {
        for (const provider of getActiveRealProviders()) {
            await throttle(provider.id)
            try {
                const post = await provider.getPostDetails(postId)
                if (post) {
                    trackRequest(provider.id)
                    return { post, providerId: provider.id }
                }
            } catch (err) {
                console.error(`[scraper/${provider.id}] getPostDetails ${postId}:`, err)
            }
        }
        const post = isDemoMode() ? await fallbackProvider.getPostDetails(postId) : null
        return { post, providerId: post ? 'fallback' : 'none' }
    }

    // ── Status / diagnostics ───────────────────────────────────────────────────

    hasActiveProviders(): boolean {
        return REAL_PROVIDERS.some(
            p => p.isAvailable() && !isOverLimit(p.id, p.monthlyLimit) && !isProviderUnreliable(p.id)
        )
    }

    /** Usage stats for all providers (for admin/debug endpoints) */
    getStats(): ProviderStats[] {
        return ALL_PROVIDERS.map(p =>
            getStats(p.id, p.name, p.monthlyLimit, p.isAvailable())
        )
    }

    getProviderStatus(): Array<{
        id: string
        name: string
        configured: boolean
        withinLimit: boolean
        priority: number
        isDemo: boolean
    }> {
        return ALL_PROVIDERS.map(p => ({
            id: p.id,
            name: p.name,
            configured: p.isAvailable(),
            withinLimit: p.id === 'fallback' || !isOverLimit(p.id, p.monthlyLimit),
            priority: p.priority,
            isDemo: p.id === 'fallback',
        }))
    }
}

export const providerManager = new ProviderManager()
