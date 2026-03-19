/**
 * TikTok Provider Manager.
 *
 * Priority order:
 *   1. Apify TikTok (tiktok-apify)      — primary, requires APIFY_API_KEY
 *   2. RapidAPI TikTok (tiktok-rapidapi) — fallback, requires RAPIDAPI_KEY
 *
 * Demo data fallback is handled upstream in lib/social-scraper/tiktok/index.ts.
 */
import type { ScraperProvider, ProviderStats } from './types'
import type { ScrapedInstagramAccount, ScrapedInstagramPost } from '@/lib/social-scraper/types'
import { tiktokApifyProvider } from './tiktok-apify-provider'
import { tiktokRapidApiProvider } from './tiktok-rapidapi-provider'
import { trackRequest, trackFailure, isOverLimit, getStats } from './usage-tracker'

const ALL_PROVIDERS: ScraperProvider[] = [tiktokApifyProvider, tiktokRapidApiProvider]

const MIN_DELAY_MS: Record<string, number> = {
    'tiktok-apify': 500,
    'tiktok-rapidapi': 500,
}

const lastCallTime = new Map<string, number>()

async function throttle(providerId: string): Promise<void> {
    const delay = MIN_DELAY_MS[providerId] ?? 500
    const last = lastCallTime.get(providerId) ?? 0
    const wait = delay - (Date.now() - last)
    if (wait > 0) await new Promise<void>(r => setTimeout(r, wait))
    lastCallTime.set(providerId, Date.now())
}

function getActiveProviders(): ScraperProvider[] {
    return ALL_PROVIDERS
        .filter(p => p.isAvailable() && !isOverLimit(p.id, p.monthlyLimit))
        .sort((a, b) => a.priority - b.priority)
}

export interface TikTokAccountResult {
    account: ScrapedInstagramAccount | null
    providerId: string
    is_demo: boolean
}

export interface TikTokPostsResult {
    posts: ScrapedInstagramPost[]
    providerId: string
    is_demo: boolean
}

class TikTokProviderManager {
    hasActiveProviders(): boolean {
        return ALL_PROVIDERS.some(
            p => p.isAvailable() && !isOverLimit(p.id, p.monthlyLimit)
        )
    }

    async getAccountData(username: string): Promise<TikTokAccountResult> {
        for (const provider of getActiveProviders()) {
            await throttle(provider.id)
            try {
                const account = await provider.getAccountData(username)
                if (account) {
                    trackRequest(provider.id)
                    console.info(`[tiktok] account @${username} → ${provider.id} ✓`)
                    return { account, providerId: provider.id, is_demo: false }
                }
                trackFailure(provider.id)
                console.warn(`[tiktok/${provider.id}] getAccountData @${username}: empty response`)
            } catch (err) {
                trackFailure(provider.id)
                console.error(`[tiktok/${provider.id}] getAccountData @${username}:`, err)
            }
        }
        return { account: null, providerId: 'none', is_demo: false }
    }

    async getPosts(username: string, limit = 30): Promise<TikTokPostsResult> {
        for (const provider of getActiveProviders()) {
            await throttle(provider.id)
            try {
                const posts = await provider.getPosts(username, limit)
                if (posts.length > 0) {
                    trackRequest(provider.id)
                    console.info(`[tiktok] posts @${username} (${posts.length}) → ${provider.id} ✓`)
                    return { posts, providerId: provider.id, is_demo: false }
                }
                trackFailure(provider.id)
                console.warn(`[tiktok/${provider.id}] getPosts @${username}: 0 posts`)
            } catch (err) {
                trackFailure(provider.id)
                console.error(`[tiktok/${provider.id}] getPosts @${username}:`, err)
            }
        }
        return { posts: [], providerId: 'none', is_demo: false }
    }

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
    }> {
        return ALL_PROVIDERS.map(p => ({
            id: p.id,
            name: p.name,
            configured: p.isAvailable(),
            withinLimit: !isOverLimit(p.id, p.monthlyLimit),
            priority: p.priority,
        }))
    }
}

export const tiktokProviderManager = new TikTokProviderManager()
