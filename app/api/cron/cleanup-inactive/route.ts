import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/lib/db'
import { sendTelegramNotification } from '@/lib/telegram'

const CRON_SECRET = process.env.CRON_SECRET || 'secret'
const INACTIVE_DAYS = 30

export async function POST(req: NextRequest) {
    const authHeader = req.headers.get('authorization')
    if (authHeader !== `Bearer ${CRON_SECRET}`) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        // Delete free accounts inactive for 30+ days (exclude Pro)
        const result = await sql`
            DELETE FROM users
            WHERE plan = 'free'
              AND last_active_at < NOW() - INTERVAL '${INACTIVE_DAYS} days'
            RETURNING id, email
        `

        const deleted = result.length
        console.log(`[Cleanup] Deleted ${deleted} inactive free accounts`)

        const message = `✅ <b>cleanup-inactive cron</b>\nDeleted: ${deleted} free accounts (inactive ${INACTIVE_DAYS}+ days)`
        sendTelegramNotification(message).catch(err => console.error('[Cleanup] Telegram failed:', err))

        return NextResponse.json({
            success: true,
            deleted,
            inactiveDays: INACTIVE_DAYS,
        })
    } catch (err) {
        console.error('[Cleanup] Error:', err)
        const message = `❌ <b>cleanup-inactive cron FAILED</b>\n${String(err).slice(0, 100)}`
        sendTelegramNotification(message).catch(e => console.error('[Cleanup] Telegram failed:', e))
        return NextResponse.json({ error: 'Cleanup failed' }, { status: 500 })
    }
}
