/**
 * Normalizes raw RapidAPI Instagram responses into clean, typed structures.
 * Handles format variations across different RapidAPI Instagram data providers.
 */
import type {
    RapidAPIUserInfo,
    RapidAPIPost,
    RapidAPIPostsResponse,
    ScrapedInstagramAccount,
    ScrapedInstagramPost,
} from '../types'

function extractHashtags(text: string): string[] {
    return Array.from(text.matchAll(/#\w+/g)).map(m => m[0].slice(1))
}

function toIso(ts: string | number | undefined): string {
    if (!ts) return new Date().toISOString()
    if (typeof ts === 'number') return new Date(ts * 1000).toISOString()
    if (/^\d+$/.test(String(ts))) return new Date(parseInt(String(ts)) * 1000).toISOString()
    try { return new Date(ts).toISOString() } catch { return new Date().toISOString() }
}

function captionText(caption: RapidAPIPost['caption']): string {
    if (!caption) return ''
    if (typeof caption === 'string') return caption
    return caption.text ?? ''
}

function bestThumbnail(post: RapidAPIPost): string {
    return (
        post.thumbnail_url ??
        post.display_url ??
        post.image_versions2?.candidates?.[0]?.url ??
        ''
    )
}

function bestVideoUrl(post: RapidAPIPost): string {
    return (
        post.video_url ??
        post.video_versions?.[0]?.url ??
        ''
    )
}

function isVideo(post: RapidAPIPost): boolean {
    if (post.is_video !== undefined) return Boolean(post.is_video)
    return post.media_type === 2 || post.product_type === 'clips' || bestVideoUrl(post) !== ''
}

function isReel(post: RapidAPIPost): boolean {
    return post.product_type === 'clips' || (isVideo(post) && (post.clips_metadata != null))
}

export function normalizeAccount(
    raw: RapidAPIUserInfo,
    username: string
): ScrapedInstagramAccount {
    // Handle nested `data.user` format
    const d = raw.data?.user ?? raw.data ?? raw
    return {
        id: (d as any).id ?? '',
        username: (d as any).username ?? username,
        display_name: (d as any).full_name ?? username,
        biography: (d as any).biography ?? '',
        thumbnail: (d as any).profile_pic_url ?? '',
        follower_count: Number((d as any).follower_count ?? 0),
        following_count: Number((d as any).following_count ?? 0),
        post_count: Number((d as any).media_count ?? 0),
        is_verified: Boolean((d as any).is_verified),
        is_private: Boolean((d as any).is_private),
        profile_url: `https://instagram.com/${(d as any).username ?? username}`,
    }
}

export function normalizePosts(
    raw: RapidAPIPostsResponse,
    username: string
): ScrapedInstagramPost[] {
    // Collect raw items from all known response shapes
    let rawItems: RapidAPIPost[] = []

    if (Array.isArray(raw.items)) rawItems = raw.items
    else if (Array.isArray(raw.collector)) rawItems = raw.collector
    else if (raw.data?.items) rawItems = raw.data.items
    else if (raw.data?.edges) rawItems = raw.data.edges.map(e => e.node)
    else if (raw.data?.user?.edge_owner_to_timeline_media?.edges) {
        rawItems = raw.data.user.edge_owner_to_timeline_media.edges.map(e => e.node)
    }

    return rawItems
        // Use || not ?? so empty strings ("") are treated as missing
        .filter(p => p.id || p.code || p.pk || p.shortcode)
        .map((p): ScrapedInstagramPost => {
            const text = captionText(p.caption)
            const id = p.id || p.pk || p.code || p.shortcode || String(Date.now())
            const shortcode = p.code || p.shortcode || id
            const ts = p.taken_at ?? p.timestamp
            return {
                post_id: id,
                shortcode,
                username,
                caption: text,
                likes: Number(p.like_count ?? 0),
                comments: Number(p.comment_count ?? 0),
                views: Number(p.video_view_count ?? p.play_count ?? p.view_count ?? 0),
                timestamp: toIso(ts),
                thumbnail: bestThumbnail(p),
                video_url: bestVideoUrl(p),
                is_video: isVideo(p),
                is_reel: isReel(p),
                duration_seconds: p.clips_metadata?.duration ?? undefined,
                hashtags: extractHashtags(text),
            }
        })
}
