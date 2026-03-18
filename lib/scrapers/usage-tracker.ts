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

const cache = new Map<string, UsageEntry>()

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
