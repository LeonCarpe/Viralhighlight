/**
 * Instagram social data module.
 *
 * Instagram (Meta) does not provide a free public API for scraping content.
 * The Instagram Graph API requires a Business or Creator account with app review approval.
 * Basic Display API was deprecated in 2024.
 *
 * This module returns curated demo data from the viral library database,
 * clearly flagged with is_demo=true so the UI can inform the user.
 *
 * To integrate real Instagram data in the future, replace the functions below
 * with calls to the Instagram Graph API using a valid access token.
 */
import type { SocialPost, SocialAccount } from './types'
import { viralLibraryDB } from '@/lib/data/viral-library-db'

export async function fetchInstagramAccount(handle: string): Promise<SocialAccount> {
    const clean = handle.replace(/^@/, '')
    return {
        platform: 'instagram',
        username: handle,
        display_name: `@${clean}`,
        thumbnail: '',
        profile_url: `https://instagram.com/${clean}`,
        is_demo: true,
    }
}

export async function fetchInstagramVideos(handle: string, limit = 30): Promise<SocialPost[]> {
    const sample = viralLibraryDB
        .filter(v => v.platform === 'instagram')
        .slice(0, limit)

    return sample.map(v => ({
        platform: 'instagram' as const,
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
