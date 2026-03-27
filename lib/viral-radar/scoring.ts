import type { AccountBaseline, Post, ScoringInput, ScoringResult, ViralStatus } from './types'

/** Minimum posts required before a baseline is considered reliable */
const MIN_BASELINE_POSTS = 5

/**
 * Calculates the engagement rate for a post.
 * ER = (likes + comments + shares + saves) / views
 */
export function calcEngagementRate(post: Post): number {
    if (!post.views || post.views === 0) return 0
    const interactions = post.likes + post.comments + post.shares + (post.saves ?? 0)
    return interactions / post.views
}

/** Returns the median value of a sorted or unsorted numeric array */
function median(values: number[]): number {
    if (!values.length) return 0
    const sorted = [...values].sort((a, b) => a - b)
    const mid = Math.floor(sorted.length / 2)
    return sorted.length % 2 !== 0
        ? sorted[mid]
        : (sorted[mid - 1] + sorted[mid]) / 2
}

/**
 * Computes an account's baseline from a list of recent posts.
 * Uses the last 20–30 posts.
 * Uses median (not mean) so a single viral outlier doesn't skew the baseline.
 */
export function computeBaseline(accountId: string, posts: Post[]): AccountBaseline {
    const recent = posts.slice(0, 30)
    const count = recent.length

    if (count === 0) {
        return {
            accountId,
            avgViews: 0,
            avgLikes: 0,
            avgComments: 0,
            avgShares: 0,
            avgEngagementRate: 0,
            postsAnalyzed: 0,
            calculatedAt: new Date().toISOString(),
        }
    }

    return {
        accountId,
        avgViews: median(recent.map(p => p.views)),
        avgLikes: median(recent.map(p => p.likes)),
        avgComments: median(recent.map(p => p.comments)),
        avgShares: median(recent.map(p => p.shares)),
        avgEngagementRate: median(recent.map(p => calcEngagementRate(p))),
        postsAnalyzed: count,
        calculatedAt: new Date().toISOString(),
    }
}

/**
 * Normalises a ratio to a 0–25 score with diminishing returns.
 * ratio of 3.0 → ~18, ratio of 5.0 → ~23, ratio of 10.0 → ~25
 */
function ratioToScore(ratio: number, max = 25): number {
    // Logarithmic curve: score = max * log(ratio + 1) / log(11)
    const capped = Math.min(ratio, 20)
    return max * Math.log(capped + 1) / Math.log(21)
}

/**
 * Converts post age and growth pattern into a velocity score.
 * New posts with high metrics score higher (fast growth signal).
 */
function calcGrowthVelocityScore(
    post: Post,
    baseline: AccountBaseline,
    hoursOld: number
): { score: number; label: ScoringResult['growthVelocity'] } {
    if (hoursOld <= 0 || !baseline.avgViews) return { score: 0, label: 'slow' }

    // Views per hour vs baseline's expected views per week (~168h posting cadence assumed)
    const postViewsPerHour = post.views / hoursOld
    const baselineViewsPerHour = baseline.avgViews / 168

    const ratio = baselineViewsPerHour > 0 ? postViewsPerHour / baselineViewsPerHour : 1

    let label: ScoringResult['growthVelocity']
    if (ratio >= 8) label = 'explosive'
    else if (ratio >= 3) label = 'fast'
    else if (ratio >= 1.2) label = 'normal'
    else label = 'slow'

    const score = ratioToScore(ratio)
    return { score, label }
}

/**
 * Core viral scoring algorithm.
 * Returns a score 0–100 and a breakdown of sub-scores.
 */
export function scorePost(input: ScoringInput): ScoringResult {
    const { post, baseline, trendSignalCount = 0, hoursOld = 72 } = input

    // Guard: no baseline data
    if (baseline.postsAnalyzed < MIN_BASELINE_POSTS) {
        return buildResult(0, 0, 0, 0, 0, post, baseline, 'slow')
    }

    const postER = calcEngagementRate(post)
    const viewsMultiplier = baseline.avgViews > 0 ? post.views / baseline.avgViews : 1
    const erMultiplier = baseline.avgEngagementRate > 0 ? postER / baseline.avgEngagementRate : 1

    // Sub-score 1: Views vs baseline (0–25)
    const viewsScore = ratioToScore(viewsMultiplier)

    // Sub-score 2: Engagement rate vs baseline (0–25)
    const engagementScore = ratioToScore(erMultiplier)

    // Sub-score 3: Growth velocity (0–25)
    const { score: growthScore, label: growthLabel } = calcGrowthVelocityScore(post, baseline, hoursOld)

    // Sub-score 4: Trend signal — how many other accounts posted similar content (0–25)
    const trendScore = Math.min(trendSignalCount * 5, 25)

    return buildResult(viewsScore, engagementScore, growthScore, trendScore, postER, post, baseline, growthLabel, viewsMultiplier, erMultiplier)
}

function buildResult(
    viewsScore: number,
    engagementScore: number,
    growthVelocityScore: number,
    trendSignalScore: number,
    engagementRate: number,
    post: Post,
    baseline: AccountBaseline,
    growthVelocity: ScoringResult['growthVelocity'],
    viewsMultiplier = 1,
    engagementMultiplier = 1
): ScoringResult {
    const score = Math.round(Math.min(viewsScore + engagementScore + growthVelocityScore + trendSignalScore, 100))

    let status: ViralStatus
    if (score >= 85) status = 'high_viral'
    else if (score >= 70) status = 'viral'
    else if (score >= 45) status = 'rising'
    else status = 'normal'

    return {
        score,
        status,
        engagementScore: Math.round(engagementScore),
        viewsScore: Math.round(viewsScore),
        growthVelocityScore: Math.round(growthVelocityScore),
        trendSignalScore: Math.round(trendSignalScore),
        engagementRate,
        viewsMultiplier,
        engagementMultiplier,
        growthVelocity,
        isViral: score >= 70,
        isHighViral: score >= 85,
    }
}

/**
 * Detects if a post is a viral spike compared to the account baseline.
 * Quick check (no full score needed).
 */
export function isViralSpike(post: Post, baseline: AccountBaseline): boolean {
    if (baseline.postsAnalyzed < MIN_BASELINE_POSTS) return false
    const viewsSpike = baseline.avgViews > 0 && post.views >= baseline.avgViews * 3
    const erSpike = baseline.avgEngagementRate > 0 && calcEngagementRate(post) >= baseline.avgEngagementRate * 2
    return viewsSpike || erSpike
}
