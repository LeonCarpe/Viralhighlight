/**
 * Data Quality Validation System
 *
 * Validates scraped data from all providers and assigns a confidence level.
 *
 * DataConfidence levels:
 *   HIGH   — all checks pass, data looks realistic
 *   MEDIUM — minor anomalies (missing fields, borderline metrics)
 *   LOW    — significant anomalies detected; treat data with caution
 *
 * On a hard failure the caller should discard the response and retry with
 * the next provider (auto-retry in ProviderManager).
 */

import type { ScrapedInstagramAccount, ScrapedInstagramPost } from '@/lib/social-scraper/types'

// ── Types ──────────────────────────────────────────────────────────────────────

export type DataConfidence = 'HIGH' | 'MEDIUM' | 'LOW'

export interface AccountValidationResult {
    valid: boolean
    confidence: DataConfidence
    warnings: string[]
}

export interface PostsValidationResult {
    posts: ScrapedInstagramPost[]
    confidence: DataConfidence
    warnings: string[]
    /** How many posts were removed during validation */
    removed: number
}

// ── Account Validator ─────────────────────────────────────────────────────────

/**
 * Validates a scraped account object.
 *
 * Returns valid=false (hard fail) when:
 *   - username is missing or doesn't match expected
 *   - follower_count is negative
 *
 * Degrades confidence when:
 *   - follower_count is 0 or missing
 *   - no display_name or bio
 */
export function validateAccount(
    account: ScrapedInstagramAccount,
    expectedUsername: string,
): AccountValidationResult {
    const warnings: string[] = []
    let confidence: DataConfidence = 'HIGH'

    const clean = cleanUsername(expectedUsername)

    // Hard failures
    if (!account || typeof account !== 'object') {
        return { valid: false, confidence: 'LOW', warnings: ['Missing account'] }
    }
    if (typeof account.username !== 'string' || !account.username) {
        return { valid: false, confidence: 'LOW', warnings: ['Missing username'] }
    }
    if (account.username.toLowerCase() !== clean) {
        return {
            valid: false,
            confidence: 'LOW',
            warnings: [`Username mismatch: got "${account.username}", expected "${clean}"`],
        }
    }
    const followers: unknown = account.follower_count
    if (typeof followers === 'number' && followers < 0) {
        return { valid: false, confidence: 'LOW', warnings: ['Negative follower_count'] }
    }

    // Soft warnings — degrade confidence
    if (followers != null && !isFiniteNumber(followers)) {
        warnings.push('follower_count is not a finite number')
        confidence = 'MEDIUM'
    } else if (!followers) {
        warnings.push('follower_count is 0 or missing')
        confidence = 'MEDIUM'
    }
    if (!account.display_name) {
        warnings.push('display_name is missing')
        if (confidence === 'HIGH') confidence = 'MEDIUM'
    }
    if (!account.post_count) {
        warnings.push('post_count is 0 or missing')
        if (confidence === 'HIGH') confidence = 'MEDIUM'
    }

    return { valid: true, confidence, warnings }
}

// ── Post Validators ───────────────────────────────────────────────────────────

function cleanUsername(username: unknown): string {
    return typeof username === 'string' ? username.replace(/^@/, '').toLowerCase() : ''
}

function isFiniteNumber(value: unknown): value is number {
    return typeof value === 'number' && Number.isFinite(value)
}

function isValidTimestamp(ts: unknown): boolean {
    if (typeof ts !== 'string') return false
    const d = new Date(ts)
    if (isNaN(d.getTime())) return false
    // Reject timestamps in the future (>1h clock skew allowed)
    if (d.getTime() > Date.now() + 3_600_000) return false
    // Reject timestamps before Instagram launched (2010-10-06)
    if (d.getTime() < new Date('2010-10-06').getTime()) return false
    return true
}

function deduplicatePosts(posts: ScrapedInstagramPost[]): ScrapedInstagramPost[] {
    const seen = new Set<string>()
    return posts.filter(p => {
        if (seen.has(p.post_id)) return false
        seen.add(p.post_id)
        return true
    })
}

/**
 * Validates and filters a list of scraped posts.
 *
 * Each post is removed (hard filter) when:
 *   - post_id is missing
 *   - likes, comments, or views is negative
 *   - timestamp is invalid, future-dated, or before Instagram launch
 *   - username is present AND doesn't match expectedUsername
 *   - is a duplicate post_id
 *
 * Confidence is degraded when:
 *   - >30% of posts were removed
 *   - <5 posts remain
 *   - any post has implausibly high engagement
 *     (likes > followerCount×3 OR comments > likes×2)
 */
export function validateAndFilterPosts(
    posts: ScrapedInstagramPost[],
    expectedUsername: string,
    followerCount?: number,
): PostsValidationResult {
    if (!Array.isArray(posts) || !posts.length) {
        return { posts: [], confidence: 'LOW', warnings: ['Empty post list'], removed: 0 }
    }

    const clean = cleanUsername(expectedUsername)
    const warnings: string[] = []
    let confidence: DataConfidence = 'HIGH'
    const originalCount = posts.length

    // Hard filters
    let filtered = posts.filter(p => {
        if (!p || typeof p !== 'object') return false
        if (!p.post_id) return false
        for (const metric of [p.likes, p.comments, p.views]) {
            if (!isFiniteNumber(metric) || metric < 0) return false
        }
        if (!isValidTimestamp(p.timestamp)) return false
        if (typeof p.username === 'string' && p.username && p.username.toLowerCase() !== clean) return false
        return true
    })

    // Deduplication
    filtered = deduplicatePosts(filtered)

    const removed = originalCount - filtered.length
    const removedPct = originalCount > 0 ? removed / originalCount : 0

    if (removedPct > 0.3) {
        warnings.push(`${Math.round(removedPct * 100)}% of posts removed by validation (${removed}/${originalCount})`)
        confidence = 'LOW'
    } else if (removed > 0) {
        warnings.push(`${removed} post(s) removed by validation`)
        if (confidence === 'HIGH') confidence = 'MEDIUM'
    }

    if (filtered.length < 5) {
        warnings.push(`Only ${filtered.length} post(s) passed validation — too few for reliable analysis`)
        if (confidence !== 'LOW') confidence = 'MEDIUM'
    }

    // Implausible engagement check (requires follower count)
    if (isFiniteNumber(followerCount) && followerCount > 0) {
        const implausible = filtered.filter(
            p => p.likes > followerCount * 3 || p.comments > p.likes * 2
        )
        if (implausible.length > 0) {
            warnings.push(`${implausible.length} post(s) have implausibly high engagement metrics`)
            if (confidence === 'HIGH') confidence = 'MEDIUM'
        }
    }

    return { posts: filtered, confidence, warnings, removed }
}

// ── Confidence merge ──────────────────────────────────────────────────────────

/** Returns the lower (more pessimistic) of two confidence levels. */
export function mergeConfidence(a: DataConfidence, b: DataConfidence): DataConfidence {
    const rank: Record<DataConfidence, number> = { HIGH: 2, MEDIUM: 1, LOW: 0 }
    return rank[a] <= rank[b] ? a : b
}
