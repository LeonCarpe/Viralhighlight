import type { SocialPost, SocialAccount, SocialPlatform } from './types'
import { fetchYouTubeAccount, fetchYouTubeVideos } from './youtube'
import { fetchTikTokAccount, fetchTikTokVideos } from './tiktok'
import { fetchInstagramAccount, fetchInstagramVideos } from './instagram'

export type { SocialPost, SocialAccount, SocialPlatform } from './types'

/** Fetches the account profile for a given platform and username */
export async function fetchAccount(platform: SocialPlatform, username: string): Promise<SocialAccount | null> {
    switch (platform) {
        case 'youtube':
            return fetchYouTubeAccount(username)
        case 'tiktok':
            return fetchTikTokAccount(username)
        case 'instagram':
            return fetchInstagramAccount(username)
        default:
            return null
    }
}

/**
 * Fetches recent videos for a social media account.
 * Applies a configurable rate limit via the built-in fetch cache.
 */
export async function fetchAccountVideos(
    platform: SocialPlatform,
    username: string,
    limit = 30
): Promise<SocialPost[]> {
    const safeLimit = Math.min(Math.max(limit, 1), 50)

    switch (platform) {
        case 'youtube':
            return fetchYouTubeVideos(username, safeLimit)
        case 'tiktok':
            return fetchTikTokVideos(username, safeLimit)
        case 'instagram':
            return fetchInstagramVideos(username, safeLimit)
        default:
            return []
    }
}

export { fetchYouTubeDescription } from './youtube'
