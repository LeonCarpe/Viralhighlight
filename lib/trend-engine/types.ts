export type TrendStatus = 'monitoring' | 'emerging' | 'strong'
export type TrendType = 'hook' | 'format' | 'topic' | 'combined'

// ─────────────────────────────────────────────────────────────
// HOOK PATTERN TREND
// Clusters posts using the same hook archetype
// ─────────────────────────────────────────────────────────────
export interface HookTrend {
    id: string
    template: string           // e.g. "Nobody talks about [X]"
    description: string
    examples: string[]         // actual hook texts
    postIds: string[]
    creatorUsernames: string[]
    platforms: string[]
    niches: string[]
    avgViralScore: number
    avgEngagementRate: number
    totalViews: number
    postCount: number
    trendScore: number
    status: TrendStatus
    growthRate: number         // simulated % growth
    firstSeenAt: string
    lastSeenAt: string
    whyItWorks: string
}

// ─────────────────────────────────────────────────────────────
// FORMAT TREND
// Clusters posts using the same video format
// ─────────────────────────────────────────────────────────────
export interface FormatTrend {
    id: string
    name: string               // human readable name
    description: string
    formats: string[]          // raw format strings matched
    postIds: string[]
    creatorUsernames: string[]
    platforms: string[]
    niches: string[]
    avgViralScore: number
    avgEngagementRate: number
    totalViews: number
    postCount: number
    trendScore: number
    status: TrendStatus
    growthRate: number
    whyItWorks: string
    exampleHooks: string[]
}

// ─────────────────────────────────────────────────────────────
// TOPIC TREND
// Clusters posts around a common topic / hashtag cluster
// ─────────────────────────────────────────────────────────────
export interface TopicTrend {
    id: string
    topic: string              // e.g. "AI Tools & Automation"
    description: string
    keywords: string[]         // hashtags/words that matched
    postIds: string[]
    creatorUsernames: string[]
    platforms: string[]
    niches: string[]
    avgViralScore: number
    avgEngagementRate: number
    totalViews: number
    postCount: number
    trendScore: number
    status: TrendStatus
    growthRate: number
    exampleHooks: string[]
    relatedHashtags: string[]
}

// ─────────────────────────────────────────────────────────────
// COMBINED TREND
// Cross-signal trend: combines hook + format + topic signals
// ─────────────────────────────────────────────────────────────
export interface DetectedTrend {
    id: string
    name: string
    description: string
    type: TrendType
    trendScore: number
    status: TrendStatus
    postCount: number
    postIds: string[]
    avgEngagementRate: number
    totalViews: number
    niches: string[]
    platforms: string[]
    topHooks: string[]
    topFormats: string[]
    topHashtags: string[]
    firstSeenAt: string
    lastSeenAt: string
    growthRate: number
    whyEmerging: string
    actionableInsight: string
}

// ─────────────────────────────────────────────────────────────
// TREND REPORT
// Full output of a single analysis run
// ─────────────────────────────────────────────────────────────
export interface TrendReport {
    analyzedAt: string
    totalPostsAnalyzed: number
    totalTrendsDetected: number
    strongTrends: number
    emergingTrends: number
    hookTrends: HookTrend[]
    formatTrends: FormatTrend[]
    topicTrends: TopicTrend[]
    overallTrends: DetectedTrend[]
}
