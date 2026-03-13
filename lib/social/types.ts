export type SocialPlatform = 'youtube' | 'tiktok' | 'instagram'

export interface SocialPost {
    platform: SocialPlatform
    username: string
    video_id: string
    caption: string
    views: number
    likes: number
    comments: number
    shares: number
    saves?: number
    timestamp: string       // ISO date
    video_url: string
    thumbnail: string
    duration_seconds?: number
    hashtags?: string[]
    is_short?: boolean      // YouTube Shorts (duration ≤ 60s)
    is_demo?: boolean       // Sourced from demo library, not live API
}

export interface SocialAccount {
    platform: SocialPlatform
    username: string
    display_name: string
    thumbnail: string
    follower_count?: number
    video_count?: number
    total_views?: number
    profile_url: string
    channel_id?: string     // YouTube channel ID
    is_demo?: boolean
}
