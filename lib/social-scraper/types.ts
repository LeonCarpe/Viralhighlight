/**
 * Raw response types from RapidAPI Instagram endpoints.
 * Provider: instagram-scraper-api2.p.rapidapi.com
 */

export interface RapidAPIUserInfo {
    data?: {
        id?: string
        username?: string
        full_name?: string
        biography?: string
        follower_count?: number
        following_count?: number
        media_count?: number
        profile_pic_url?: string
        is_private?: boolean
        is_verified?: boolean
        // Some providers nest under 'user'
        user?: {
            id?: string
            username?: string
            full_name?: string
            follower_count?: number
            media_count?: number
            profile_pic_url?: string
        }
    }
    // Some providers return flat structure
    id?: string
    username?: string
    full_name?: string
    follower_count?: number
    media_count?: number
    profile_pic_url?: string
}

export interface RapidAPIPost {
    id?: string
    code?: string          // shortcode
    pk?: string
    taken_at?: number      // Unix timestamp
    media_type?: number    // 1=photo, 2=video, 8=carousel
    product_type?: string  // 'clips' = Reel
    caption?: { text?: string } | string
    like_count?: number
    comment_count?: number
    video_view_count?: number
    play_count?: number
    view_count?: number
    image_versions2?: {
        candidates?: Array<{ url: string; width: number; height: number }>
    }
    display_url?: string
    thumbnail_url?: string
    video_url?: string
    video_versions?: Array<{ url: string; width: number; height: number }>
    clips_metadata?: {
        music_info?: { title?: string; artist_name?: string }
        duration?: number
    }
    // Flat format (some providers)
    shortcode?: string
    timestamp?: string | number
    thumbnail?: string
    is_video?: boolean
}

export interface RapidAPIPostsResponse {
    data?: {
        items?: RapidAPIPost[]
        edges?: Array<{ node: RapidAPIPost }>
        user?: {
            edge_owner_to_timeline_media?: {
                edges?: Array<{ node: RapidAPIPost }>
                count?: number
            }
        }
        // Pagination
        next_max_id?: string
        more_available?: boolean
    }
    // Some providers return flat array
    items?: RapidAPIPost[]
    collector?: RapidAPIPost[]
}

/** Normalized account result from any Instagram data provider */
export interface ScrapedInstagramAccount {
    id: string
    username: string
    display_name: string
    biography: string
    thumbnail: string
    follower_count: number
    following_count: number
    post_count: number
    is_verified: boolean
    is_private: boolean
    profile_url: string
}

/** Normalized post result from any Instagram data provider */
export interface ScrapedInstagramPost {
    post_id: string
    shortcode: string
    username: string
    caption: string
    likes: number
    comments: number
    views: number
    timestamp: string          // ISO date
    thumbnail: string
    video_url: string
    is_video: boolean
    is_reel: boolean
    duration_seconds?: number
    hashtags: string[]
}
