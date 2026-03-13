import type { SocialPost } from '@/lib/social/types'
import { computeBaseline, scorePost, calcEngagementRate } from '@/lib/viral-radar/scoring'
import type { Post, AccountBaseline } from '@/lib/viral-radar/types'

/** Maps a SocialPost to the internal Post type used by the scoring engine */
function toPost(sp: SocialPost): Post {
    return {
        id: sp.video_id,
        accountId: sp.username,
        platform: sp.platform as Post['platform'],
        postUrl: sp.video_url,
        thumbnailUrl: sp.thumbnail,
        caption: sp.caption,
        hashtags: sp.hashtags ?? [],
        views: sp.views,
        likes: sp.likes,
        comments: sp.comments,
        shares: sp.shares,
        saves: sp.saves,
        postedAt: sp.timestamp,
        scannedAt: new Date().toISOString(),
    }
}

export interface ScoredPost extends SocialPost {
    viral_score: number
    viral_status: 'normal' | 'rising' | 'viral' | 'high_viral'
    engagement_rate: number
    views_multiplier: number
    hours_old: number
}

export interface AccountAnalysisResult {
    baseline: AccountBaseline
    all_posts: ScoredPost[]
    viral_candidates: ScoredPost[]
    is_demo: boolean
}

/**
 * Runs the full viral detection pipeline on a list of social posts.
 *
 * 1. Computes the account baseline from all posts
 * 2. Scores each post against the baseline
 * 3. Returns viral candidates (score ≥ 45) sorted by score
 */
export function analyzeAccountVideos(username: string, posts: SocialPost[]): AccountAnalysisResult {
    if (!posts.length) {
        return {
            baseline: {
                accountId: username,
                avgViews: 0, avgLikes: 0, avgComments: 0, avgShares: 0,
                avgEngagementRate: 0, postsAnalyzed: 0,
                calculatedAt: new Date().toISOString(),
            },
            all_posts: [],
            viral_candidates: [],
            is_demo: false,
        }
    }

    const converted = posts.map(toPost)
    const baseline = computeBaseline(username, converted)
    const isDemo = posts.some(p => p.is_demo)

    const all_posts: ScoredPost[] = posts.map((sp, i) => {
        const post = converted[i]
        const hoursOld = Math.max((Date.now() - new Date(sp.timestamp).getTime()) / 3_600_000, 0.5)
        const result = scorePost({ post, baseline, hoursOld })
        return {
            ...sp,
            viral_score: result.score,
            viral_status: result.status,
            engagement_rate: calcEngagementRate(post),
            views_multiplier: result.viewsMultiplier,
            hours_old: hoursOld,
        }
    })

    const viral_candidates = all_posts
        .filter(p => p.viral_score >= 45)
        .sort((a, b) => b.viral_score - a.viral_score)

    return { baseline, all_posts, viral_candidates, is_demo: isDemo }
}
