import type { SocialPost } from '@/lib/social/types'
import { computeBaseline, calcEngagementRate } from '@/lib/viral-radar/scoring'
import type { Post, AccountBaseline, ViralStatus } from '@/lib/viral-radar/types'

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

/**
 * Historical viral scoring — designed for account analysis, not live monitoring.
 *
 * The real-time scoring algorithm penalizes old posts via growth velocity
 * (a 6-month-old post with 10M views looks "slow"). For historical comparison
 * we care only about outperformance vs the account baseline.
 *
 * For video posts: compare views to avgViews
 * For image posts (views=0): compare likes to avgLikes
 * Score: ~23 at 1x, ~45 at 3x, ~65 at 5x, ~80 at 8x, ~100 at 20x
 */
function scoreHistoricalPost(
    sp: SocialPost,
    baseline: AccountBaseline,
): { score: number; status: ViralStatus; viewsMultiplier: number } {
    const isVideo = sp.views > 0
    const metric = isVideo ? sp.views : sp.likes
    const baselineMetric = isVideo
        ? (baseline.avgViews || baseline.avgLikes)
        : (baseline.avgLikes || baseline.avgViews)

    if (!baselineMetric || !metric) return { score: 0, status: 'normal', viewsMultiplier: 0 }

    const multiplier = metric / baselineMetric
    const capped = Math.min(multiplier, 20)
    // log curve: 1x→23, 3x→45, 5x→63, 10x→79, 20x→100
    const score = Math.min(Math.round(25 * Math.log(capped + 1) / Math.log(21) * 4), 100)

    const status: ViralStatus =
        score >= 85 ? 'high_viral' :
        score >= 70 ? 'viral' :
        score >= 30 ? 'rising' :
        'normal'

    return { score, status, viewsMultiplier: multiplier }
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
        const { score, status, viewsMultiplier } = scoreHistoricalPost(sp, baseline)
        return {
            ...sp,
            viral_score: score,
            viral_status: status,
            engagement_rate: calcEngagementRate(post),
            views_multiplier: viewsMultiplier,
            hours_old: hoursOld,
        }
    })

    const viral_candidates = all_posts
        .filter(p => p.viral_score >= 30)
        .sort((a, b) => b.viral_score - a.viral_score)

    return { baseline, all_posts, viral_candidates, is_demo: isDemo }
}
