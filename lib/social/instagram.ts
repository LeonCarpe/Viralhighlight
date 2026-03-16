/**
 * Instagram social data module.
 *
 * Data source priority:
 *   1. RapidAPI (when RAPIDAPI_KEY is configured) — live public Instagram data
 *   2. Demo library fallback (viralLibraryDB) — used when no API key is present
 *
 * RapidAPI setup: https://rapidapi.com/heymarta/api/instagram-scraper-api2
 * Set RAPIDAPI_KEY in .env.local (and Vercel env vars for production).
 */
import type { SocialPost, SocialAccount } from './types'
import { getInstagramAccount, getInstagramPosts } from '@/lib/social-scraper/instagram'

export async function fetchInstagramAccount(handle: string): Promise<SocialAccount> {
    return getInstagramAccount(handle)
}

export async function fetchInstagramVideos(handle: string, limit = 30): Promise<SocialPost[]> {
    return getInstagramPosts(handle, limit)
}
