/**
 * Apify TikTok provider.
 *
 * Actor used: clockworks~tiktok-scraper
 *   - Supports profile info + recent videos
 *   - Input: { profiles: ["@username"], resultsPerPage: N, shouldDownloadVideos: false }
 *
 * Required env: APIFY_API_KEY
 */
import type { ScrapedInstagramAccount, ScrapedInstagramPost } from '@/lib/social-scraper/types'
import { runActor, isApifyConfigured } from './client'

// ── Actor & raw shapes ────────────────────────────────────────────────────────

const TIKTOK_ACTOR = 'clockworks~tiktok-scraper'

interface RawTikTokItem {
    // Profile fields (present when type === 'user')
    authorMeta?: {
        id?: string
        name?: string          // display name
        nickName?: string      // @handle
        avatar?: string
        fans?: number
        following?: number
        video?: number
        verified?: boolean
        privateAccount?: boolean
    }
    // Video fields
    id?: string
    text?: string              // caption
    createTime?: number        // Unix seconds
    createTimeISO?: string
    diggCount?: number         // likes
    shareCount?: number
    playCount?: number         // views
    commentCount?: number
    covers?: string[]
    webVideoUrl?: string
    videoMeta?: {
        duration?: number
        coverUrl?: string
        downloadAddr?: string
    }
    hashtags?: Array<{ name: string }>
    // top-level type marker
    type?: string
}

// ── Normalizers ───────────────────────────────────────────────────────────────

export function normalizeTikTokAccount(item: RawTikTokItem, username: string): ScrapedInstagramAccount {
    const author = item.authorMeta ?? {}
    const clean = (author.nickName ?? username).replace(/^@/, '').toLowerCase()
    return {
        id: author.id ?? '',
        username: clean,
        display_name: author.name ?? author.nickName ?? username,
        biography: '',
        thumbnail: author.avatar ?? '',
        follower_count: author.fans ?? 0,
        following_count: author.following ?? 0,
        post_count: author.video ?? 0,
        is_verified: author.verified ?? false,
        is_private: author.privateAccount ?? false,
        profile_url: `https://tiktok.com/@${clean}`,
    }
}

export function normalizeTikTokPost(item: RawTikTokItem, username: string): ScrapedInstagramPost | null {
    const id = item.id
    if (!id) return null

    const caption = item.text ?? ''
    const hashtags = item.hashtags?.map(h => h.name) ??
        Array.from(caption.matchAll(/#\w+/g)).map(m => m[0].slice(1))

    const ts = item.createTimeISO
        ?? (item.createTime ? new Date(item.createTime * 1000).toISOString() : new Date().toISOString())

    const thumbnail = item.videoMeta?.coverUrl ?? item.covers?.[0] ?? ''
    const videoUrl = item.videoMeta?.downloadAddr ?? item.webVideoUrl ?? ''
    const clean = (item.authorMeta?.nickName ?? username).replace(/^@/, '').toLowerCase()

    return {
        post_id: id,
        shortcode: id,
        username: clean,
        caption,
        likes: item.diggCount ?? 0,
        comments: item.commentCount ?? 0,
        views: item.playCount ?? 0,
        timestamp: ts,
        thumbnail,
        video_url: videoUrl,
        is_video: true,
        is_reel: true,
        duration_seconds: item.videoMeta?.duration ?? undefined,
        hashtags,
    }
}

// ── Public API ────────────────────────────────────────────────────────────────

export function isTikTokApifyAvailable(): boolean {
    return isApifyConfigured()
}

export async function fetchTikTokAccount(username: string): Promise<ScrapedInstagramAccount | null> {
    const clean = username.replace(/^@/, '').toLowerCase()
    const results = await runActor<RawTikTokItem>(
        TIKTOK_ACTOR,
        {
            profiles: [`@${clean}`],
            resultsPerPage: 1,
            shouldDownloadVideos: false,
            profileScrapingMode: 'user',
        },
        1
    )
    if (!results?.length) return null
    // The first item from a profile-only scrape contains authorMeta
    return normalizeTikTokAccount(results[0], clean)
}

export async function fetchTikTokPosts(username: string, limit = 30): Promise<ScrapedInstagramPost[]> {
    const clean = username.replace(/^@/, '').toLowerCase()
    const results = await runActor<RawTikTokItem>(
        TIKTOK_ACTOR,
        {
            profiles: [`@${clean}`],
            resultsPerPage: Math.min(limit, 50),
            shouldDownloadVideos: false,
        },
        Math.min(limit, 50)
    )
    if (!results?.length) return []
    return results
        .map(item => normalizeTikTokPost(item, clean))
        .filter((p): p is ScrapedInstagramPost => p !== null)
}
