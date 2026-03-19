/**
 * TikTok social data module.
 *
 * Delegates to the real TikTok scraping pipeline (lib/social-scraper/tiktok).
 * Requires RAPIDAPI_KEY with a TikTok-compatible host configured.
 * Falls back to demo library when no provider is available and DEMO_MODE=true.
 */
import type { SocialPost, SocialAccount } from './types'
import { getTikTokAccount, getTikTokPosts } from '@/lib/social-scraper/tiktok'

export async function fetchTikTokAccount(handle: string): Promise<SocialAccount> {
    return getTikTokAccount(handle)
}

export async function fetchTikTokVideos(handle: string, limit = 30): Promise<SocialPost[]> {
    return getTikTokPosts(handle, limit)
}
