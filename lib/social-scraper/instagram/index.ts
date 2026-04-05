/**
 * Instagram data pipeline.
 *
 * Priority order (each step tried until one succeeds):
 *   1. Neon cache   — always checked first (free, fast)
 *   2. RapidAPI     — when RAPIDAPI_KEY is set
 *   3. Apify        — when APIFY_API_KEY is set
 *   4. ScraperAPI   — when SCRAPERAPI_KEY is set
 *   5. Demo library — always available as last resort
 *
 * Provider rotation and fallback are handled by providerManager.
 * This file owns the cache layer on top of provider results.
 */
import { viralLibraryDB } from '@/lib/data/viral-library-db'
import type { SocialPost, SocialAccount } from '@/lib/social/types'
import type { ScrapedInstagramPost } from '../types'
import { providerManager } from '@/lib/scrapers/provider-manager'
import { isDemoMode } from '@/lib/demo-mode'
import {
    getCachedAccount, setCachedAccount,
    getCachedPosts, setCachedPosts,
} from './cache'

function toSocialPost(p: ScrapedInstagramPost, username: string, isDemoOverride?: boolean): SocialPost {
    return {
        platform: 'instagram',
        username,
        // Use shortcode (alphanumeric) as video_id — the transcription and analysis pipeline
        // expects a shortcode to call instagram-service /transcribe/:shortcode and /video-url/:shortcode.
        // p.shortcode = p.code || p.shortcode || p.id (see normalize.ts) — prefers the alphanumeric code.
        video_id: p.shortcode || p.post_id,
        caption: p.caption,
        views: p.views,
        likes: p.likes,
        comments: p.comments,
        shares: 0,
        timestamp: p.timestamp,
        video_url: p.video_url || `https://instagram.com/p/${p.shortcode}/`,
        thumbnail: p.thumbnail,
        duration_seconds: p.duration_seconds,
        hashtags: p.hashtags,
        is_short: true, // Instagram is always vertical short-form
        is_demo: isDemoOverride ?? false,
    }
}

/**
 * @deprecated Kept for backward compatibility with API routes that
 * check this flag for the `has_real_data` response field.
 * Prefer hasAnyRealProvider() for multi-provider awareness.
 */
export function hasRapidAPIKey(): boolean {
    return Boolean(process.env.RAPIDAPI_KEY)
}

/** True when at least one real scraping provider (non-fallback) is configured and within limits */
export function hasAnyRealProvider(): boolean {
    return providerManager.hasActiveProviders()
}

export async function getInstagramAccount(username: string): Promise<SocialAccount> {
    const clean = username.replace(/^@/, '').toLowerCase()

    if (hasAnyRealProvider()) {
        // 1. Cache hit
        const cached = await getCachedAccount(clean)
        if (cached) {
            return {
                platform: 'instagram',
                username: clean,
                display_name: cached.display_name || `@${clean}`,
                thumbnail: cached.thumbnail,
                follower_count: cached.follower_count,
                video_count: cached.post_count,
                profile_url: cached.profile_url,
                is_demo: false,
            }
        }

        // 2. Fetch via provider manager
        const { account, is_demo } = await providerManager.getAccountData(clean)

        if (!account) {
            // Strict mode: provider failed, return minimal shell (no fake metrics)
            return {
                platform: 'instagram',
                username: clean,
                display_name: `@${clean}`,
                thumbnail: '',
                profile_url: `https://instagram.com/${clean}`,
                is_demo: false,
            }
        }

        if (!is_demo) await setCachedAccount(account)
        return {
            platform: 'instagram',
            username: clean,
            display_name: account.display_name || `@${clean}`,
            thumbnail: account.thumbnail,
            follower_count: account.follower_count,
            video_count: account.post_count,
            profile_url: account.profile_url,
            is_demo,
        }
    }

    // No providers configured — return demo account shell
    return {
        platform: 'instagram',
        username: clean,
        display_name: `@${clean}`,
        thumbnail: '',
        profile_url: `https://instagram.com/${clean}`,
        is_demo: true,
    }
}

export async function getInstagramPosts(username: string, limit = 30): Promise<SocialPost[]> {
    const clean = username.replace(/^@/, '').toLowerCase()

    if (hasAnyRealProvider()) {
        // 1. Cache hit
        const cached = await getCachedPosts(clean)
        if (cached?.length) {
            return cached.slice(0, limit).map(p => toSocialPost(p, clean, false))
        }

        // 2. Fetch via provider manager (posts are already validated + filtered)
        const { posts, is_demo } = await providerManager.getPosts(clean, limit)
        if (posts.length) {
            // Quality gate: require at least one post with real metrics (views or likes > 0).
            // Guards against RapidAPI returning stub/empty posts (e.g. 1 post with all zeros).
            const hasRealMetrics = posts.some(p => p.views > 0 || p.likes > 0)
            if (hasRealMetrics) {
                if (!is_demo) await setCachedPosts(clean, posts)
                return posts.slice(0, limit).map(p => toSocialPost(p, clean, is_demo))
            }
            console.warn(`[instagram] @${clean}: all ${posts.length} post(s) have 0 views and 0 likes — falling through to demo`)
        }

        // Real provider returned nothing or zero-metric data — fall through to demo data
    }

    // Demo fallback — always available when no real providers configured

    const demo = viralLibraryDB
        .filter(v => v.platform === 'instagram')
        .slice(0, limit)

    return demo.map(v => ({
        platform: 'instagram' as const,
        username: clean,
        video_id: v.id,
        caption: v.caption,
        views: v.views,
        likes: v.likes,
        comments: v.comments,
        shares: v.shares ?? 0,
        saves: v.saves,
        timestamp: v.postedAt,
        video_url: v.url,
        thumbnail: v.thumbnail ?? '',
        duration_seconds: v.durationSeconds,
        hashtags: v.hashtags,
        is_short: true,
        is_demo: true,
    }))
}

export type { ScrapedInstagramAccount, ScrapedInstagramPost } from '../types'
