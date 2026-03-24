/**
 * TikTok data pipeline.
 *
 * Priority order (each step tried until one succeeds):
 *   1. RapidAPI TikTok scrapers — when RAPIDAPI_KEY is set
 *   2. Demo library             — always available as last resort
 *
 * Provider identity is never exposed to callers.
 * All data is returned as SocialPost / SocialAccount.
 */
import type { SocialPost, SocialAccount } from '@/lib/social/types'
import type { ScrapedInstagramPost } from '../types'
import { tiktokProviderManager } from '@/lib/scrapers/tiktok-provider-manager'
import { viralLibraryDB } from '@/lib/data/viral-library-db'

function toSocialPost(
    p: ScrapedInstagramPost,
    username: string,
    is_demo: boolean
): SocialPost {
    return {
        platform: 'tiktok',
        username,
        video_id: p.post_id,
        caption: p.caption,
        views: p.views,
        likes: p.likes,
        comments: p.comments,
        shares: 0,
        timestamp: p.timestamp,
        video_url: p.video_url,
        thumbnail: p.thumbnail,
        duration_seconds: p.duration_seconds,
        hashtags: p.hashtags,
        is_short: true,
        is_demo,
    }
}

export function hasTikTokProvider(): boolean {
    return tiktokProviderManager.hasActiveProviders()
}

export async function getTikTokAccount(username: string): Promise<SocialAccount> {
    const clean = username.replace(/^@/, '').toLowerCase()

    if (hasTikTokProvider()) {
        const { account } = await tiktokProviderManager.getAccountData(clean)
        if (account) {
            return {
                platform: 'tiktok',
                username: clean,
                display_name: account.display_name || `@${clean}`,
                thumbnail: account.thumbnail,
                follower_count: account.follower_count,
                video_count: account.post_count,
                profile_url: account.profile_url,
                is_demo: false,
            }
        }
    }

    return {
        platform: 'tiktok',
        username: clean,
        display_name: `@${clean}`,
        thumbnail: '',
        profile_url: `https://tiktok.com/@${clean}`,
        is_demo: true,
    }
}

export async function getTikTokPosts(username: string, limit = 30): Promise<SocialPost[]> {
    const clean = username.replace(/^@/, '').toLowerCase()

    if (hasTikTokProvider()) {
        const { posts, is_demo } = await tiktokProviderManager.getPosts(clean, limit)
        if (posts.length) {
            // Quality gate: require at least one post with real metrics (views or likes > 0).
            const hasRealMetrics = posts.some(p => p.views > 0 || p.likes > 0)
            if (hasRealMetrics) {
                return posts.slice(0, limit).map(p => toSocialPost(p, clean, is_demo))
            }
            console.warn(`[tiktok] @${clean}: all ${posts.length} post(s) have 0 views and 0 likes — falling through to demo`)
        }
        // Provider returned nothing or zero-metric data — fall through to demo data
    }

    // Demo fallback — always available when no real providers configured

    const demo = viralLibraryDB
        .filter(v => v.platform === 'tiktok')
        .slice(0, limit)

    return demo.map(v => ({
        platform: 'tiktok' as const,
        username: clean,
        video_id: v.id,
        caption: v.caption,
        views: v.views,
        likes: v.likes,
        comments: v.comments,
        shares: v.shares ?? 0,
        timestamp: v.postedAt,
        video_url: v.url,
        thumbnail: v.thumbnail ?? '',
        duration_seconds: v.durationSeconds,
        hashtags: v.hashtags,
        is_short: true,
        is_demo: true,
    }))
}
