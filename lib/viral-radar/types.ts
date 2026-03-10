export type Platform = 'tiktok' | 'instagram' | 'youtube' | 'twitter'

export type ViralStatus = 'normal' | 'rising' | 'viral' | 'high_viral'

export interface TrackedAccount {
    id: string
    userId: string
    platform: Platform
    handle: string               // @username
    displayName: string
    avatarUrl?: string
    profileUrl: string
    followerCount?: number
    addedAt: string              // ISO date
    isActive: boolean
    lastScannedAt?: string
}

export interface Post {
    id: string
    accountId: string
    platform: Platform
    postUrl: string
    thumbnailUrl?: string
    caption: string
    hashtags: string[]
    views: number
    likes: number
    comments: number
    shares: number
    saves?: number
    postedAt: string             // ISO date
    scannedAt: string            // ISO date
    viralScore?: number
    viralStatus?: ViralStatus
    isDetectedViral?: boolean
}

export interface AccountBaseline {
    accountId: string
    avgViews: number
    avgLikes: number
    avgComments: number
    avgShares: number
    avgEngagementRate: number    // (likes+comments+shares) / views
    postsAnalyzed: number
    calculatedAt: string
}

export interface ViralPost {
    id: string
    post: Post
    account: TrackedAccount
    viralScore: number           // 0–100
    viralStatus: ViralStatus
    viewsMultiplier: number      // vs account baseline (e.g. 4.2x)
    engagementMultiplier: number
    growthVelocity: 'slow' | 'normal' | 'fast' | 'explosive'
    detectedAt: string
    aiInsight?: AIInsight
    trendIds: string[]           // IDs of trends this post belongs to
}

export interface AIInsight {
    id: string
    postId: string
    hookBreakdown: string        // What makes the hook compelling
    contentStructure: string     // Storytelling/format analysis
    storytellingPattern: string  // Narrative arc used
    whyViral: string             // Key reasons it went viral
    generatedAt: string
}

export interface EmergingTrend {
    id: string
    name: string                 // e.g. "3 Tips in 10 Seconds"
    description: string
    commonHook: string
    contentFormat: string
    popularNiches: string[]
    platforms: Platform[]
    postCount: number            // How many viral posts share this pattern
    avgViralScore: number
    firstDetectedAt: string
    lastSeenAt: string
    examplePostIds: string[]
    isActive: boolean
}

export interface ViralAlert {
    id: string
    userId: string
    type: 'viral_post' | 'high_viral' | 'emerging_trend' | 'early_viral'
    title: string
    description: string
    relatedPostId?: string
    relatedTrendId?: string
    isRead: boolean
    createdAt: string
}

// Scoring inputs for the algorithm
export interface ScoringInput {
    post: Post
    baseline: AccountBaseline
    trendSignalCount?: number    // How many other accounts posted similar content
    hoursOld?: number            // Age of the post in hours
}

export interface ScoringResult {
    score: number                // 0–100
    status: ViralStatus
    engagementScore: number      // 0–25
    viewsScore: number           // 0–25
    growthVelocityScore: number  // 0–25
    trendSignalScore: number     // 0–25
    engagementRate: number
    viewsMultiplier: number
    engagementMultiplier: number
    growthVelocity: 'slow' | 'normal' | 'fast' | 'explosive'
    isViral: boolean
    isHighViral: boolean
}
