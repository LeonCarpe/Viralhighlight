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

// ── Demo data ──────────────────────────────────────────────────────────────────

const YT_DEMO_POSTS: Omit<SocialPost, 'username'>[] = [
    { platform: 'youtube', video_id: 'demo_yt_1', caption: "I tried every productivity system for 30 days — here's what actually worked\nThe honest results of testing GTD, Zettelkasten, time-blocking and more.", views: 2_800_000, likes: 142_000, comments: 8_400, shares: 0, timestamp: '2024-11-15T14:00:00Z', video_url: 'https://youtube.com/watch?v=demo_yt_1', thumbnail: 'https://picsum.photos/seed/yt1/640/360', duration_seconds: 847, hashtags: ['productivity', 'gtd', 'timemanagement'], is_short: false, is_demo: true },
    { platform: 'youtube', video_id: 'demo_yt_2', caption: 'The $0 side hustle that made me $12,000 in 3 months (no experience needed)', views: 5_100_000, likes: 318_000, comments: 21_600, shares: 0, timestamp: '2024-10-22T16:30:00Z', video_url: 'https://youtube.com/watch?v=demo_yt_2', thumbnail: 'https://picsum.photos/seed/yt2/640/360', duration_seconds: 1124, hashtags: ['sidehustle', 'makemoney', 'passiveincome'], is_short: false, is_demo: true },
    { platform: 'youtube', video_id: 'demo_yt_3', caption: 'I quit my 6-figure job to test this — 90-day update', views: 3_400_000, likes: 201_000, comments: 14_200, shares: 0, timestamp: '2024-09-10T12:00:00Z', video_url: 'https://youtube.com/watch?v=demo_yt_3', thumbnail: 'https://picsum.photos/seed/yt3/640/360', duration_seconds: 952, hashtags: ['entrepreneurship', 'quitmyjob', 'business'], is_short: false, is_demo: true },
    { platform: 'youtube', video_id: 'demo_yt_4', caption: "Nobody talks about this AI tool (it's replacing $10k/month agencies)", views: 1_900_000, likes: 97_000, comments: 6_800, shares: 0, timestamp: '2024-08-28T18:00:00Z', video_url: 'https://youtube.com/watch?v=demo_yt_4', thumbnail: 'https://picsum.photos/seed/yt4/640/360', duration_seconds: 678, hashtags: ['ai', 'aitools', 'automation'], is_short: false, is_demo: true },
    { platform: 'youtube', video_id: 'demo_yt_5', caption: 'The YouTube algorithm change nobody noticed (affects all creators)', views: 890_000, likes: 52_000, comments: 4_100, shares: 0, timestamp: '2024-07-14T10:00:00Z', video_url: 'https://youtube.com/watch?v=demo_yt_5', thumbnail: 'https://picsum.photos/seed/yt5/640/360', duration_seconds: 743, hashtags: ['youtube', 'algorithm', 'creatoreconomy'], is_short: false, is_demo: true },
    { platform: 'youtube', video_id: 'demo_yt_6', caption: 'I analyzed 1000 viral videos — these 3 patterns appear in ALL of them', views: 4_200_000, likes: 263_000, comments: 18_900, shares: 0, timestamp: '2024-06-05T08:00:00Z', video_url: 'https://youtube.com/watch?v=demo_yt_6', thumbnail: 'https://picsum.photos/seed/yt6/640/360', duration_seconds: 1240, hashtags: ['viralvideo', 'contentcreation', 'youtubetips'], is_short: false, is_demo: true },
    { platform: 'youtube', video_id: 'demo_yt_7', caption: 'Stop doing this if you want to grow on YouTube in 2025 #shorts', views: 7_800_000, likes: 420_000, comments: 32_000, shares: 0, timestamp: '2024-05-20T20:00:00Z', video_url: 'https://youtube.com/watch?v=demo_yt_7', thumbnail: 'https://picsum.photos/seed/yt7/640/360', duration_seconds: 58, hashtags: ['youtube', 'shorts', 'youtubegrowth'], is_short: true, is_demo: true },
    { platform: 'youtube', video_id: 'demo_yt_8', caption: 'How I went from 0 to 100k subscribers in 8 months (full breakdown)', views: 2_100_000, likes: 138_000, comments: 9_200, shares: 0, timestamp: '2024-04-12T14:00:00Z', video_url: 'https://youtube.com/watch?v=demo_yt_8', thumbnail: 'https://picsum.photos/seed/yt8/640/360', duration_seconds: 1580, hashtags: ['youtube', 'subscribers', 'growth'], is_short: false, is_demo: true },
]

function getYouTubeDemoAccount(handle: string): SocialAccount & { channel_id: string } {
    return {
        platform: 'youtube',
        username: handle.replace(/^@/, ''),
        display_name: `@${handle.replace(/^@/, '')}`,
        thumbnail: '',
        follower_count: 124_000,
        video_count: 48,
        profile_url: `https://youtube.com/@${handle.replace(/^@/, '')}`,
        channel_id: 'demo_channel',
        is_demo: true,
    }
}

export function getYouTubeDemoPosts(handle: string): SocialPost[] {
    return YT_DEMO_POSTS.map(p => ({ ...p, username: handle.replace(/^@/, '') }))
}

// ── YouTube Data API v3 ────────────────────────────────────────────────────────

/** Returns extended SocialAccount with channel_id set */
export async function fetchYouTubeAccount(handle: string): Promise<(SocialAccount & { channel_id: string }) | null> {
    const key = process.env.YOUTUBE_API_KEY
    if (!key) return getYouTubeDemoAccount(handle)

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
    if (!key) return getYouTubeDemoPosts(handle).slice(0, limit)

    // Use provided channelId or look it up (avoids double quota hit when called from route)
    let resolvedChannelId = channelId
    if (!resolvedChannelId) {
        const account = await fetchYouTubeAccount(handle)
        if (!account) return getYouTubeDemoPosts(handle).slice(0, limit)
        resolvedChannelId = account.channel_id
    }

    const count = Math.min(limit, 50)

    // Step 1: Get recent video IDs via search
    const searchRes = await fetch(
        `${YT_BASE}/search?channelId=${resolvedChannelId}&type=video&order=date&part=id,snippet&maxResults=${count}&key=${key}`,
        { cache: 'no-store' }
    )
    const searchData = await searchRes.json()
    if (!searchData.items?.length) return getYouTubeDemoPosts(handle).slice(0, limit)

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
