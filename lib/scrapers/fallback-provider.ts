/**
 * Demo Library Fallback provider.
 *
 * Always available — no API key required.
 * Returns realistic demo data from viralLibraryDB so the
 * system never returns an empty response even when all
 * real providers are unavailable or over their limits.
 */
import type { ScraperProvider } from './types'
import type { ScrapedInstagramAccount, ScrapedInstagramPost } from '@/lib/social-scraper/types'
import { viralLibraryDB } from '@/lib/data/viral-library-db'

const instagramPosts = viralLibraryDB.filter(v => v.platform === 'instagram')

export const fallbackProvider: ScraperProvider = {
    id: 'fallback',
    name: 'Demo Library Fallback',
    monthlyLimit: 0, // unlimited
    priority: 999,

    isAvailable(): boolean {
        return true
    },

    async getAccountData(username: string): Promise<ScrapedInstagramAccount> {
        const clean = username.replace(/^@/, '').toLowerCase()
        const totalViews = instagramPosts.reduce((s, v) => s + v.views, 0)
        const avgViews = instagramPosts.length ? Math.round(totalViews / instagramPosts.length) : 0

        return {
            id: '',
            username: clean,
            display_name: `@${clean}`,
            biography: `Demo profile for ${clean}. Add RAPIDAPI_KEY, APIFY_API_KEY, or SCRAPERAPI_KEY to enable live data.`,
            thumbnail: '',
            follower_count: Math.max(avgViews * 10, 10000),
            following_count: 500,
            post_count: instagramPosts.length,
            is_verified: false,
            is_private: false,
            profile_url: `https://instagram.com/${clean}`,
        }
    },

    async getPosts(username: string, limit = 30): Promise<ScrapedInstagramPost[]> {
        const clean = username.replace(/^@/, '').toLowerCase()
        return instagramPosts.slice(0, limit).map(v => ({
            post_id: v.id,
            shortcode: v.id,
            username: clean,
            caption: v.caption,
            likes: v.likes,
            comments: v.comments,
            views: v.views,
            timestamp: v.postedAt,
            thumbnail: v.thumbnail ?? '',
            video_url: v.url ?? '',
            is_video: true,
            is_reel: true,
            duration_seconds: v.durationSeconds,
            hashtags: v.hashtags,
        }))
    },

    async getPostDetails(postId: string): Promise<ScrapedInstagramPost | null> {
        const v = viralLibraryDB.find(x => x.id === postId && x.platform === 'instagram')
        if (!v) return null
        return {
            post_id: v.id,
            shortcode: v.id,
            username: v.creatorUsername ?? '',
            caption: v.caption,
            likes: v.likes,
            comments: v.comments,
            views: v.views,
            timestamp: v.postedAt,
            thumbnail: v.thumbnail ?? '',
            video_url: v.url ?? '',
            is_video: true,
            is_reel: true,
            duration_seconds: v.durationSeconds,
            hashtags: v.hashtags,
        }
    },
}
