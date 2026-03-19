/**
 * In-memory usage tracker with monthly auto-reset.
 *
 * In serverless environments each instance tracks independently;
 * this is intentional — it prevents any single instance from
 * exceeding the per-minute rate limit and keeps overhead minimal.
 * Monthly limits are a soft guidance: the real quota enforcement
 * is on the provider side.
 */

import type { ProviderStats } from './types'

interface UsageEntry {
    requestsUsed: number
    /** "YYYY-MM" — resets when month changes */
    monthKey: string
    lastRequestAt: string | null
}

interface ReliabilityEntry {
    successes: number
    failures: number
    /** Responses that were discarded by the data-validation layer */
    invalidData: number
}

const cache = new Map<string, UsageEntry>()
const reliability = new Map<string, ReliabilityEntry>()

function currentMonthKey(): string {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function getEntry(providerId: string): UsageEntry {
    const mk = currentMonthKey()
    const existing = cache.get(providerId)
    if (!existing || existing.monthKey !== mk) {
        const fresh: UsageEntry = { requestsUsed: 0, monthKey: mk, lastRequestAt: null }
        cache.set(providerId, fresh)
        return fresh
    }
    return existing
}

export function trackRequest(providerId: string): void {
    const entry = getEntry(providerId)
    entry.requestsUsed++
    entry.lastRequestAt = new Date().toISOString()
    cache.set(providerId, entry)

    const r = reliability.get(providerId) ?? { successes: 0, failures: 0, invalidData: 0 }
    r.successes++
    reliability.set(providerId, r)
}

export function trackFailure(providerId: string): void {
    const r = reliability.get(providerId) ?? { successes: 0, failures: 0, invalidData: 0 }
    r.failures++
    reliability.set(providerId, r)
}

export function trackInvalidData(providerId: string): void {
    const r = reliability.get(providerId) ?? { successes: 0, failures: 0, invalidData: 0 }
    r.invalidData++
    reliability.set(providerId, r)
}

/**
 * Returns a 0..1 reliability score for the provider.
 * Score = successes / (successes + failures + invalidData)
 * Returns 1.0 when there are no observations yet (benefit of the doubt).
 */
export function getReliabilityScore(providerId: string): number {
    const r = reliability.get(providerId)
    if (!r) return 1.0
    const total = r.successes + r.failures + r.invalidData
    if (total === 0) return 1.0
    return r.successes / total
}

/**
 * Returns true when a provider has ≥5 observations and a reliability
 * score below 0.2 — meaning it fails or returns bad data 80%+ of the time.
 */
export function isProviderUnreliable(providerId: string): boolean {
    const r = reliability.get(providerId)
    if (!r) return false
    const total = r.successes + r.failures + r.invalidData
    if (total < 5) return false
    return getReliabilityScore(providerId) < 0.2
}

export function isOverLimit(providerId: string, monthlyLimit: number): boolean {
    if (monthlyLimit === 0) return false // 0 = unlimited
    const entry = getEntry(providerId)
    return entry.requestsUsed >= monthlyLimit
}

export function getStats(
    providerId: string,
    name: string,
    monthlyLimit: number,
    configured: boolean
): ProviderStats {
    const entry = getEntry(providerId)
    const nextMonth = new Date()
    nextMonth.setMonth(nextMonth.getMonth() + 1)
    nextMonth.setDate(1)
    nextMonth.setHours(0, 0, 0, 0)

    return {
        providerId,
        name,
        requestsUsed: entry.requestsUsed,
        monthlyLimit,
        lastRequestAt: entry.lastRequestAt,
        isNearLimit: monthlyLimit > 0 && entry.requestsUsed >= monthlyLimit * 0.8,
        resetAt: nextMonth.toISOString(),
        configured,
    }
}
