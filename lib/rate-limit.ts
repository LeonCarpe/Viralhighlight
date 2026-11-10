// In-memory fixed-window limiter. Per-instance only: on multi-instance/serverless deploys the
// effective limit is per warm instance, so back it with a shared store for hard guarantees.
const buckets = new Map<string, { count: number; resetAt: number }>()
const MAX_BUCKETS = 10_000

export function consumeRateLimit(
    key: string,
    max: number,
    windowMs: number
): { allowed: boolean; retryAfter: number } {
    const now = Date.now()
    if (buckets.size > MAX_BUCKETS) {
        for (const [k, v] of buckets) if (now >= v.resetAt) buckets.delete(k)
    }
    const entry = buckets.get(key)
    if (!entry || now >= entry.resetAt) {
        buckets.set(key, { count: 1, resetAt: now + windowMs })
        return { allowed: true, retryAfter: 0 }
    }
    if (entry.count >= max) {
        return { allowed: false, retryAfter: Math.ceil((entry.resetAt - now) / 1000) }
    }
    entry.count++
    return { allowed: true, retryAfter: 0 }
}

export function getClientIp(request: Request): string {
    return (
        request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
        request.headers.get('x-real-ip') ||
        'unknown'
    )
}
