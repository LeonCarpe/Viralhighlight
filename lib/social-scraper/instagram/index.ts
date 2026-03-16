/**
 * Instagram data pipeline.
 *
 * Priority:
 *   1. Neon cache (if fresh)
 *   2. RapidAPI (if RAPIDAPI_KEY is set)
 *   3. Demo library fallback (viralLibraryDB)
 */
import { viralLibraryDB } from '@/lib/data/viral-library-db'
import type { SocialPost, SocialAccount } from '@/lib/social/types'
import type { ScrapedInstagramPost } from '../types'
import { fetchInstagramProfile, fetchInstagramPosts } from './rapidapi'
import {
    getCachedAccount, setCachedAccount,
    getCachedPosts, setCachedPosts,
} from './cache'

function toSocialPost(p: ScrapedInstagramPost, username: string): SocialPost {
    return {
        platform: 'instagram',
        username,
        video_id: p.post_id,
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
        is_demo: false,
    }
}

/** Whether the RapidAPI key is configured */
export function hasRapidAPIKey(): boolean {
    return Boolean(process.env.RAPIDAPI_KEY)
}

export async function getInstagramAccount(username: string): Promise<SocialAccount> {
    const clean = username.replace(/^@/, '').toLowerCase()

    if (hasRapidAPIKey()) {
        // 1. Check cache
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

        // 2. Fetch from RapidAPI
        const profile = await fetchInstagramProfile(clean)
        if (profile) {
            await setCachedAccount(profile)
            return {
                platform: 'instagram',
                username: clean,
                display_name: profile.display_name || `@${clean}`,
                thumbnail: profile.thumbnail,
                follower_count: profile.follower_count,
                video_count: profile.post_count,
                profile_url: profile.profile_url,
                is_demo: false,
            }
        }
    }

    // 3. Demo fallback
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

    if (hasRapidAPIKey()) {
        // 1. Check cache
        const cached = await getCachedPosts(clean)
        if (cached?.length) {
            return cached.slice(0, limit).map(p => toSocialPost(p, clean))
        }

        // 2. Fetch from RapidAPI
        const raw = await fetchInstagramPosts(clean, limit)
        if (raw.length) {
            await setCachedPosts(clean, raw)
            return raw.slice(0, limit).map(p => toSocialPost(p, clean))
        }
    }

    // 3. Demo library fallback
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
