/**
 * Apify scraper provider — Instagram primary.
 *
 * Priority 1: Apify is the primary data source for Instagram.
 * RapidAPI is the fallback (priority 2).
 *
 * Required env: APIFY_API_KEY
 * Optional env: APIFY_MONTHLY_LIMIT (default 500)
 *
 * Actors:
 *   apify/instagram-profile-scraper  — account metadata
 *   apify/instagram-scraper          — recent posts
 */
import type { ScraperProvider } from './types'
import type { ScrapedInstagramPost } from '@/lib/social-scraper/types'
import {
    isInstagramApifyAvailable,
    fetchInstagramAccount,
    fetchInstagramPosts,
    normalizePost,
} from './apify/instagram'
import { runActor } from './apify/client'

export const apifyProvider: ScraperProvider = {
    id: 'apify',
    name: 'Apify Instagram',
    get monthlyLimit() {
        return parseInt(process.env.APIFY_MONTHLY_LIMIT ?? '500')
    },
    priority: 1,

    isAvailable(): boolean {
        return isInstagramApifyAvailable()
    },

    async getAccountData(username: string) {
        return fetchInstagramAccount(username)
    },

    async getPosts(username: string, limit = 30) {
        return fetchInstagramPosts(username, limit)
    },

    async getPostDetails(postId: string): Promise<ScrapedInstagramPost | null> {
        const results = await runActor<Parameters<typeof normalizePost>[0]>(
            'apify~instagram-scraper',
            {
                directUrls: [`https://www.instagram.com/p/${postId}/`],
                resultsType: 'posts',
                resultsLimit: 1,
            },
            1
        )
        if (!results?.length) return null
        return normalizePost(results[0], '')
    },
}
