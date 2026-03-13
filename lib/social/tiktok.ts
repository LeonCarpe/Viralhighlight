/**
 * TikTok social data module.
 *
 * TikTok does not provide a free public API for video data retrieval.
 * The TikTok Research API requires application approval (https://developers.tiktok.com/products/research-api/).
 *
 * This module returns curated demo data from the viral library database,
 * clearly flagged with is_demo=true so the UI can inform the user.
 *
 * To integrate real TikTok data in the future, replace the functions below
 * with calls to an approved Research API token or a licensed data provider.
 */
import type { SocialPost, SocialAccount } from './types'
import { viralLibraryDB } from '@/lib/data/viral-library-db'

export async function fetchTikTokAccount(handle: string): Promise<SocialAccount> {
    const clean = handle.replace(/^@/, '')
    return {
        platform: 'tiktok',
        username: handle,
        display_name: `@${clean}`,
        thumbnail: '',
        profile_url: `https://tiktok.com/@${clean}`,
        is_demo: true,
    }
}

export async function fetchTikTokVideos(handle: string, limit = 30): Promise<SocialPost[]> {
    const sample = viralLibraryDB
        .filter(v => v.platform === 'tiktok')
        .slice(0, limit)

    return sample.map(v => ({
        platform: 'tiktok' as const,
        username: handle,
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
        is_demo: true,
    }))
}
