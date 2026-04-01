import type { SocialPost, SocialAccount } from './types'

const YT_BASE = 'https://www.googleapis.com/youtube/v3'

/** Search YouTube channels by query — returns up to `limit` results */
export async function searchYouTubeChannels(
    query: string,
    limit = 6,
): Promise<{ username: string; full_name: string; profile_pic_url: string; is_verified: boolean; channel_id: string }[]> {
    const key = process.env.YOUTUBE_API_KEY
    if (!key || !query.trim()) return []

    try {
        const res = await fetch(
            `${YT_BASE}/search?type=channel&part=id,snippet&q=${encodeURIComponent(query)}&maxResults=${limit}&key=${key}`,
            { next: { revalidate: 300 } },
        )
        if (!res.ok) return []
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const data = await res.json() as { items?: any[] }
        return (data.items ?? []).map(item => ({
            channel_id:     item.id?.channelId ?? '',
            username:       item.snippet?.channelTitle ?? '',
            full_name:      item.snippet?.channelTitle ?? '',
            profile_pic_url: item.snippet?.thumbnails?.default?.url ?? '',
            is_verified:    false,
        })).filter(c => c.channel_id)
    } catch {
        return []
    }
}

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

    // Helper to shape a channels.list item into a SocialAccount
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    function toAccount(ch: any, displayHandle: string): SocialAccount & { channel_id: string } {
        return {
            platform:       'youtube',
            username:       displayHandle,
            display_name:   ch.snippet.title,
            thumbnail:      ch.snippet.thumbnails?.default?.url ?? '',
            follower_count: parseInt(ch.statistics?.subscriberCount ?? '0'),
            video_count:    parseInt(ch.statistics?.videoCount ?? '0'),
            total_views:    parseInt(ch.statistics?.viewCount ?? '0'),
            profile_url:    `https://youtube.com/@${displayHandle}`,
            channel_id:     ch.id,
        }
    }

    // 1. forHandle (new-style @handle) — exact, cheapest (1 quota unit)
    // 2. forUsername (legacy username) — exact fallback
    for (const param of [`forHandle=${encodeURIComponent(clean)}`, `forUsername=${encodeURIComponent(clean)}`]) {
        try {
            const res = await fetch(
                `${YT_BASE}/channels?${param}&part=id,snippet,statistics&key=${key}`,
                { next: { revalidate: 3600 } }
            )
            if (!res.ok) {
                // Surface quota/auth errors immediately — no point trying more
                if (res.status === 403) {
                    const errBody = await res.json().catch(() => ({})) as Record<string, unknown>
                    const reason = (errBody as Record<string, {errors?: {reason?: string}[]}>).error?.errors?.[0]?.reason
                    if (reason === 'quotaExceeded') throw Object.assign(new Error('YouTube API quota exceeded. Try again tomorrow.'), { code: 'QUOTA_EXCEEDED' })
                    throw Object.assign(new Error('YouTube API key error. Check your YOUTUBE_API_KEY in Vercel env vars.'), { code: 'API_KEY_ERROR' })
                }
                continue
            }
            const data = await res.json()
            const ch = data.items?.[0]
            if (ch) return toAccount(ch, clean)
        } catch (e) {
            const err = e as Error & { code?: string }
            if (err.code === 'QUOTA_EXCEEDED' || err.code === 'API_KEY_ERROR') throw err
            /* other errors: try next param */
        }
    }

    // 3. search.list fallback (100 quota units) — works for any channel name/title
    //    Needed when the user types a display name rather than an exact @handle
    try {
        const searchRes = await fetch(
            `${YT_BASE}/search?type=channel&part=id,snippet&q=${encodeURIComponent(clean)}&maxResults=1&key=${key}`,
            { cache: 'no-store' }
        )
        if (!searchRes.ok) {
            if (searchRes.status === 403) {
                const errBody = await searchRes.json().catch(() => ({})) as Record<string, unknown>
                const reason = (errBody as Record<string, {errors?: {reason?: string}[]}>).error?.errors?.[0]?.reason
                if (reason === 'quotaExceeded') throw Object.assign(new Error('YouTube API quota exceeded. Try again tomorrow.'), { code: 'QUOTA_EXCEEDED' })
            }
            return null
        }
        const searchData = await searchRes.json()
        const channelId = searchData.items?.[0]?.id?.channelId as string | undefined
        if (channelId) {
            const detailRes = await fetch(
                `${YT_BASE}/channels?id=${channelId}&part=id,snippet,statistics&key=${key}`,
                { next: { revalidate: 3600 } }
            )
            if (detailRes.ok) {
                const detailData = await detailRes.json()
                const ch = detailData.items?.[0]
                if (ch) return toAccount(ch, ch.snippet?.customUrl?.replace(/^@/, '') ?? clean)
            }
        }
    } catch (e) {
        const err = e as Error & { code?: string }
        if (err.code === 'QUOTA_EXCEEDED') throw err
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
