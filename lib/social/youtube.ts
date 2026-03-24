import type { SocialPost, SocialAccount } from './types'

const YT_BASE = 'https://www.googleapis.com/youtube/v3'

function parseDuration(dur: string): number {
    const m = dur.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
    if (!m) return 0
    return parseInt(m[1] ?? '0') * 3600 + parseInt(m[2] ?? '0') * 60 + parseInt(m[3] ?? '0')
}

function extractHashtags(text: string): string[] {
    return Array.from(text.matchAll(/#\w+/g)).map(m => m[0].slice(1))
}

// ── YouTube Data API v3 ────────────────────────────────────────────────────────

/** Returns extended SocialAccount with channel_id set */
export async function fetchYouTubeAccount(handle: string): Promise<(SocialAccount & { channel_id: string }) | null> {
    const key = process.env.YOUTUBE_API_KEY
    if (!key) return null

    const clean = handle.replace(/^@/, '')

    // Try forHandle (new-style @handle) first, then forUsername (legacy)
    for (const param of [`forHandle=${clean}`, `forUsername=${clean}`]) {
        const res = await fetch(
            `${YT_BASE}/channels?${param}&part=id,snippet,statistics&key=${key}`,
            { next: { revalidate: 3600 } }
        )
        const data = await res.json()
        const ch = data.items?.[0]
        if (!ch) continue

        return {
            platform: 'youtube',
            username: handle,
            display_name: ch.snippet.title,
            thumbnail: ch.snippet.thumbnails?.default?.url ?? '',
            follower_count: parseInt(ch.statistics?.subscriberCount ?? '0'),
            video_count: parseInt(ch.statistics?.videoCount ?? '0'),
            total_views: parseInt(ch.statistics?.viewCount ?? '0'),
            profile_url: `https://youtube.com/@${clean}`,
            channel_id: ch.id,
        }
    }

    return null
}

export async function fetchYouTubeVideos(handle: string, limit = 30, channelId?: string): Promise<SocialPost[]> {
    const key = process.env.YOUTUBE_API_KEY
    if (!key) return []

    // Use provided channelId or look it up (avoids double quota hit when called from route)
    let resolvedChannelId = channelId
    if (!resolvedChannelId) {
        const account = await fetchYouTubeAccount(handle)
        if (!account) return []
        resolvedChannelId = account.channel_id
    }

    const count = Math.min(limit, 50)

    // Step 1: Get recent video IDs via search
    const searchRes = await fetch(
        `${YT_BASE}/search?channelId=${resolvedChannelId}&type=video&order=date&part=id,snippet&maxResults=${count}&key=${key}`,
        { cache: 'no-store' }
    )
    const searchData = await searchRes.json()
    if (!searchData.items?.length) return []

    // Step 2: Batch-fetch stats for all videos
    const ids = (searchData.items as { id: { videoId: string } }[]).map(i => i.id.videoId).join(',')
    const statsRes = await fetch(
        `${YT_BASE}/videos?id=${ids}&part=statistics,contentDetails,snippet&key=${key}`,
        { cache: 'no-store' }
    )
    const statsData = await statsRes.json()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (statsData.items ?? []).map((v: any): SocialPost => {
        const secs = parseDuration(v.contentDetails?.duration ?? 'PT0S')
        const desc = (v.snippet?.description ?? '').slice(0, 400)
        return {
            platform: 'youtube',
            username: handle,
            video_id: v.id,
            caption: v.snippet.title + (desc ? '\n' + desc : ''),
            views: parseInt(v.statistics?.viewCount ?? '0'),
            likes: parseInt(v.statistics?.likeCount ?? '0'),
            comments: parseInt(v.statistics?.commentCount ?? '0'),
            shares: 0,
            timestamp: v.snippet.publishedAt,
            video_url: `https://youtube.com/watch?v=${v.id}`,
            thumbnail: v.snippet.thumbnails?.medium?.url ?? v.snippet.thumbnails?.default?.url ?? '',
            duration_seconds: secs,
            hashtags: extractHashtags(desc),
            is_short: secs > 0 && secs <= 60,
        }
    })
}

/** Returns the YouTube video description (used as transcript fallback) */
export async function fetchYouTubeDescription(videoId: string): Promise<string | null> {
    const key = process.env.YOUTUBE_API_KEY
    if (!key) return null

    const res = await fetch(
        `${YT_BASE}/videos?id=${videoId}&part=snippet&key=${key}`,
        { next: { revalidate: 7200 } }
    )
    const data = await res.json()
    return data.items?.[0]?.snippet?.description ?? null
}
