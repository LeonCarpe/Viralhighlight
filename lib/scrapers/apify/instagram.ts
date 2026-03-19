/**
 * Apify Instagram provider.
 *
 * Actors used:
 *   apify/instagram-profile-scraper — account metadata (fast ~10s)
 *   apify/instagram-scraper         — recent posts (medium ~30-45s)
 *
 * Required env: APIFY_API_KEY
 */
import type { ScrapedInstagramAccount, ScrapedInstagramPost } from '@/lib/social-scraper/types'
import { runActor, isApifyConfigured } from './client'

// ── Raw shapes ────────────────────────────────────────────────────────────────

interface RawProfile {
    username?: string
    fullName?: string
    biography?: string
    profilePicUrl?: string
    followersCount?: number
    followsCount?: number
    postsCount?: number
    verified?: boolean
    private?: boolean
    id?: string
}

interface RawPost {
    id?: string
    shortCode?: string
    type?: string        // 'Image' | 'Video' | 'Reel' | 'Sidecar'
    caption?: string
    likesCount?: number
    commentsCount?: number
    videoViewCount?: number
    timestamp?: string
    displayUrl?: string
    videoUrl?: string
    videoDuration?: number
    hashtags?: string[]
    isVideo?: boolean
    ownerUsername?: string
}

// ── Normalizers ───────────────────────────────────────────────────────────────

export function normalizeProfile(p: RawProfile, username: string): ScrapedInstagramAccount {
    return {
        id: p.id ?? '',
        username: (p.username ?? username).toLowerCase(),
        display_name: p.fullName ?? username,
        biography: p.biography ?? '',
        thumbnail: p.profilePicUrl ?? '',
        follower_count: p.followersCount ?? 0,
        following_count: p.followsCount ?? 0,
        post_count: p.postsCount ?? 0,
        is_verified: p.verified ?? false,
        is_private: p.private ?? false,
        profile_url: `https://instagram.com/${p.username ?? username}`,
    }
}

export function normalizePost(p: RawPost, username: string): ScrapedInstagramPost {
    const caption = p.caption ?? ''
    const hashtags = p.hashtags?.length
        ? p.hashtags
        : Array.from(caption.matchAll(/#\w+/g)).map(m => m[0].slice(1))
    const isVideo = p.isVideo ?? (p.type === 'Video' || p.type === 'Reel' || Boolean(p.videoUrl))
    const isReel = p.type === 'Reel' || (isVideo && Boolean(p.videoUrl))
    const id = (p.id || p.shortCode) ?? String(Date.now())

    return {
        post_id: id,
        shortcode: p.shortCode || id,
        username: (p.ownerUsername ?? username).toLowerCase(),
        caption,
        likes: p.likesCount ?? 0,
        comments: p.commentsCount ?? 0,
        views: p.videoViewCount ?? 0,
        timestamp: p.timestamp ? new Date(p.timestamp).toISOString() : new Date().toISOString(),
        thumbnail: p.displayUrl ?? '',
        video_url: p.videoUrl ?? '',
        is_video: isVideo,
        is_reel: isReel,
        duration_seconds: p.videoDuration ?? undefined,
        hashtags,
    }
}

// ── Public API ────────────────────────────────────────────────────────────────

export function isInstagramApifyAvailable(): boolean {
    return isApifyConfigured()
}

export async function fetchInstagramAccount(username: string): Promise<ScrapedInstagramAccount | null> {
    const clean = username.replace(/^@/, '').toLowerCase()
    const results = await runActor<RawProfile>(
        'apify~instagram-profile-scraper',
        { usernames: [clean] },
        1
    )
    if (!results?.length) return null
    const account = normalizeProfile(results[0], clean)
    // Reject private accounts or obvious mismatches
    if (account.is_private) return null
    return account
}

export async function fetchInstagramPosts(username: string, limit = 30): Promise<ScrapedInstagramPost[]> {
    const clean = username.replace(/^@/, '').toLowerCase()
    const results = await runActor<RawPost>(
        'apify~instagram-scraper',
        {
            directUrls: [`https://www.instagram.com/${clean}/`],
            resultsType: 'posts',
            resultsLimit: Math.min(limit, 50),
        },
        Math.min(limit, 50)
    )
    if (!results?.length) return []
    return results
        .filter(p => p.id || p.shortCode)
        .map(p => normalizePost(p, clean))
}
