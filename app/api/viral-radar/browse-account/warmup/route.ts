import { NextResponse } from 'next/server'

/**
 * GET /api/viral-radar/browse-account/warmup
 *
 * Pings the instagram-service health endpoint to prevent Render free-tier sleeping.
 * Called on page mount so the service is awake by the time the user searches.
 */
export const maxDuration = 60

export async function GET() {
    if (!process.env.INSTAGRAM_SERVICE_URL) {
        return NextResponse.json({ ok: false, reason: 'no_service' })
    }

    const base = process.env.INSTAGRAM_SERVICE_URL.replace(/\/$/, '')
    try {
        const res = await fetch(`${base}/health`, {
            signal: AbortSignal.timeout(58_000),
        })
        return NextResponse.json({ ok: res.ok })
    } catch {
        return NextResponse.json({ ok: false, reason: 'timeout_or_error' })
    }
}
