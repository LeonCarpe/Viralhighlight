/**
 * Raw response types from RapidAPI TikTok scraper endpoints.
 * Covers both known providers:
 *   - tiktok-api-fast-reliable-data-scraper.p.rapidapi.com
 *   - tiktok-scrapper-videos-music-challenges-downloader.p.rapidapi.com
 *
 * TikTok APIs differ significantly in their shape; all known variants
 * are unioned here so the normalizer can handle them generically.
 */

export interface TikTokRawUser {
    // Standard TikTok graph fields
    id?: string
    uid?: string
    uniqueId?: string
    username?: string
    nickname?: string
    signature?: string
    bio?: string
    avatarThumb?: string
    avatarMedium?: string
    avatar?: string
    profile_pic_url?: string
    verified?: boolean
    is_verified?: boolean
    privateAccount?: boolean
    is_private?: boolean

    // Stats may be nested or inlined
    followerCount?: number
    followingCount?: number
    videoCount?: number
    fans?: number
    following?: number
    video_count?: number
    follower_count?: number
    following_count?: number
}

export interface TikTokRawStats {
    followerCount?: number
    followingCount?: number
    videoCount?: number
    heartCount?: number
    diggCount?: number
    fans?: number
}

export interface TikTokUserResponse {
    // Format: { user: {...}, stats: {...} }
    user?: TikTokRawUser
    stats?: TikTokRawStats

    // Format: { data: { user: {...}, stats: {...} } }
    data?: {
        user?: TikTokRawUser & { stats?: TikTokRawStats }
        stats?: TikTokRawStats
        // Format: { data: { userInfo: { user: {...}, stats: {...} } } }
        userInfo?: {
            user?: TikTokRawUser
            stats?: TikTokRawStats
        }
    }

    // Flat format — some scrapers return top-level user fields
    id?: string
    uniqueId?: string
    nickname?: string
    follower_count?: number
    following_count?: number
}

export interface TikTokRawVideo {
    // Identifiers
    id?: string
    video_id?: string

    // Caption / description
    desc?: string
    description?: string
    caption?: string

    // Timestamps
    createTime?: number
    create_time?: number
    created_at?: number

    // Engagement — nested stats
    stats?: {
        playCount?: number
        diggCount?: number
        commentCount?: number
        shareCount?: number
        collectCount?: number
    }

    // Engagement — flat fields (some providers)
    play_count?: number
    like_count?: number
    digg_count?: number
    comment_count?: number
    share_count?: number
    view_count?: number

    // Video metadata — nested
    video?: {
        playAddr?: string
        play_addr?: string
        downloadAddr?: string
        cover?: string
        dynamicCover?: string
        duration?: number
        width?: number
        height?: number
    }

    // Video metadata — flat
    play_url?: string
    download_url?: string
    cover?: string
    thumbnail?: string
    duration?: number
    duration_seconds?: number

    music?: {
        title?: string
        authorName?: string
    }
}

export interface TikTokFeedResponse {
    // Format A: { data: { videos: [...] } }
    data?: {
        videos?: TikTokRawVideo[]
        items?: TikTokRawVideo[]
        cursor?: string | number
        hasMore?: boolean
        has_more?: boolean
    }

    // Format B: { body: { itemList: [...] } }
    body?: {
        itemList?: TikTokRawVideo[]
        hasMore?: boolean
        cursor?: string | number
    }

    // Format C: top-level array or named list
    items?: TikTokRawVideo[]
    videos?: TikTokRawVideo[]
    result?: TikTokRawVideo[]
    itemList?: TikTokRawVideo[]

    // Pagination at top level
    cursor?: string | number
    hasMore?: boolean
    has_more?: boolean
    nextCursor?: string | number
}
