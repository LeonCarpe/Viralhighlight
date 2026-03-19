/**
 * Apify TikTok scraper provider.
 *
 * Priority 1: Apify is the primary source for TikTok.
 * RapidAPI TikTok is the fallback (priority 2).
 *
 * Required env: APIFY_API_KEY
 * Actor: clockworks~tiktok-scraper
 */
import type { ScraperProvider } from './types'
import {
    isTikTokApifyAvailable,
    fetchTikTokAccount,
    fetchTikTokPosts,
} from './apify/tiktok'

export const tiktokApifyProvider: ScraperProvider = {
    id: 'tiktok-apify',
    name: 'Apify TikTok',
    get monthlyLimit() {
        return parseInt(process.env.APIFY_MONTHLY_LIMIT ?? '500')
    },
    priority: 1,

    isAvailable(): boolean {
        return isTikTokApifyAvailable()
    },

    async getAccountData(username: string) {
        return fetchTikTokAccount(username)
    },

    async getPosts(username: string, limit = 30) {
        return fetchTikTokPosts(username, limit)
    },

    async getPostDetails(_postId: string) {
        // TikTok post detail not supported via this actor
        return null
    },
}
