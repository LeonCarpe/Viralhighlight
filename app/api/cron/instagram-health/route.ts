import { NextRequest, NextResponse } from 'next/server'
import { bearerToken, isValidSecret } from '@/lib/auth/secret'
import { sendTelegramNotification } from '@/lib/telegram'

const HEALTH_TIMEOUT_MS = 20_000

/**
 * GET /api/cron/instagram-health
 * Daily probe of the instagram-service (Fly/Render). Alerts on Telegram when it is down,
 * so scraping failures are not mistaken for bugs in the Next.js app.
 */
export async function GET(req: NextRequest) {
    const cronSecret = req.headers.get('x-cron-secret') ?? bearerToken(req)
    if (!isValidSecret(cronSecret, process.env.CRON_SECRET)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const base = process.env.INSTAGRAM_SERVICE_URL?.replace(/\/$/, '')
    if (!base) {
        return NextResponse.json({ ok: false, error: 'INSTAGRAM_SERVICE_URL is not configured' }, { status: 503 })
    }

    const startedAt = Date.now()
    try {
        const res = await fetch(`${base}/health`, { signal: AbortSignal.timeout(HEALTH_TIMEOUT_MS), cache: 'no-store' })
        const durationMs = Date.now() - startedAt

        if (!res.ok) throw new Error(`health returned HTTP ${res.status}`)

        return NextResponse.json({ ok: true, status: res.status, durationMs })
    } catch (err) {
        const reason = err instanceof Error ? err.message : String(err)
        console.error('[cron/instagram-health] instagram-service unhealthy:', reason)
        await sendTelegramNotification(
            `❌ <b>instagram-health cron</b>\ninstagram-service is down: ${reason.slice(0, 120)}`
        )
        return NextResponse.json({ ok: false, error: reason, durationMs: Date.now() - startedAt }, { status: 503 })
    }
}
