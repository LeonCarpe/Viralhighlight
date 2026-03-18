/**
 * Normalizes raw RapidAPI TikTok responses into the shared ScrapedInstagramAccount
 * and ScrapedInstagramPost types (field-compatible, platform set by the caller).
 */
import type { TikTokUserResponse, TikTokRawVideo, TikTokFeedResponse } from './types'
import type { ScrapedInstagramAccount, ScrapedInstagramPost } from '../types'

function extractHashtags(text: string): string[] {
    return Array.from(text.matchAll(/#\w+/g)).map(m => m[0].slice(1))
}

function toIso(ts: string | number | undefined): string {
    if (!ts) return new Date().toISOString()
    if (typeof ts === 'number') return new Date(ts * 1000).toISOString()
    try { return new Date(ts).toISOString() } catch { return new Date().toISOString() }
}

export function normalizeTikTokAccount(
    raw: TikTokUserResponse,
    username: string
): ScrapedInstagramAccount {
    // Unwrap the most common nesting patterns
    const info = raw.data?.userInfo
    const u = raw.user ?? raw.data?.user ?? info?.user ?? (raw as any)
    const s = raw.stats ?? raw.data?.stats ?? info?.stats ?? (raw.data?.user as any)?.stats ?? {}

    return {
        id:              u.id ?? u.uid ?? '',
        username:        u.uniqueId ?? u.username ?? username,
        display_name:    u.nickname ?? u.display_name ?? username,
        biography:       u.signature ?? u.bio ?? '',
        thumbnail:       u.avatarThumb ?? u.avatarMedium ?? u.avatar ?? u.profile_pic_url ?? '',
        follower_count:  Number(s.followerCount ?? s.fans ?? u.followerCount ?? u.follower_count ?? 0),
        following_count: Number(s.followingCount ?? s.following ?? u.followingCount ?? u.following_count ?? 0),
        post_count:      Number(s.videoCount ?? u.videoCount ?? u.video_count ?? 0),
        is_verified:     Boolean(u.verified ?? u.is_verified ?? false),
        is_private:      Boolean(u.privateAccount ?? u.is_private ?? false),
        profile_url:     `https://tiktok.com/@${u.uniqueId ?? username}`,
    }
}

function normalizeVideo(v: TikTokRawVideo, username: string): ScrapedInstagramPost {
    const text = v.desc ?? v.description ?? v.caption ?? ''
    const id = v.id ?? v.video_id ?? String(Date.now())
    const ts = v.createTime ?? v.create_time ?? v.created_at

    const likes    = Number(v.stats?.diggCount ?? v.digg_count ?? v.like_count ?? 0)
    const views    = Number(v.stats?.playCount ?? v.play_count ?? v.view_count ?? 0)
    const comments = Number(v.stats?.commentCount ?? v.comment_count ?? 0)

    const videoUrl  = v.video?.playAddr ?? v.video?.play_addr ?? v.video?.downloadAddr ?? v.play_url ?? v.download_url ?? ''
    const thumbnail = v.video?.cover ?? v.video?.dynamicCover ?? v.cover ?? v.thumbnail ?? ''
    const duration  = v.video?.duration ?? v.duration ?? v.duration_seconds

    return {
        post_id:          id,
        shortcode:        id,
        username,
        caption:          text,
        likes,
        comments,
        views,
        timestamp:        toIso(ts),
        thumbnail,
        video_url:        videoUrl,
        is_video:         true,
        is_reel:          true, // TikTok is always video
        duration_seconds: duration,
        hashtags:         extractHashtags(text),
    }
}

export function normalizeTikTokPosts(
    raw: TikTokFeedResponse,
    username: string
): ScrapedInstagramPost[] {
    // Collect raw items from all known response shapes
    let items: TikTokRawVideo[] = []

    if (Array.isArray(raw.data?.videos))   items = raw.data!.videos!
    else if (Array.isArray(raw.data?.items))    items = raw.data!.items!
    else if (Array.isArray(raw.body?.itemList)) items = raw.body!.itemList!
    else if (Array.isArray(raw.itemList))        items = raw.itemList!
    else if (Array.isArray(raw.items))           items = raw.items
    else if (Array.isArray(raw.videos))          items = raw.videos
    else if (Array.isArray(raw.result))          items = raw.result
    else if (Array.isArray(raw))                 items = raw as TikTokRawVideo[]

    return items
        .filter(v => v.id ?? v.video_id)
        .map(v => normalizeVideo(v, username))
}

export function hasTikTokMore(raw: TikTokFeedResponse): boolean {
    return Boolean(
        raw.hasMore ?? raw.has_more ??
        raw.data?.hasMore ?? raw.data?.has_more ??
        raw.body?.hasMore
    )
}

export function getTikTokCursor(raw: TikTokFeedResponse): string | undefined {
    const c = raw.cursor ?? raw.nextCursor ?? raw.data?.cursor ?? raw.body?.cursor
    return c != null ? String(c) : undefined
}
