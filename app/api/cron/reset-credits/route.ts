import { NextRequest, NextResponse } from 'next/server'
import { resetMonthlyCredits } from '@/lib/credits/service'
import { sendCreditsRenewedEmail } from '@/lib/email'
import { sendTelegramNotification } from '@/lib/telegram'
import { bearerToken, isValidSecret } from '@/lib/auth/secret'

export async function GET(request: NextRequest) {
    if (!isValidSecret(bearerToken(request), process.env.CRON_SECRET)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const startTime = Date.now()
    console.log('[cron/reset-credits] Starting monthly credit reset at', new Date().toISOString())

    try {
        const resetUsers = await resetMonthlyCredits()
        const duration = Date.now() - startTime

        console.log(`[cron/reset-credits] Reset complete: ${resetUsers.length} users in ${duration}ms`)

        const message = `✅ <b>reset-credits cron</b>\nReset: ${resetUsers.length} users in ${duration}ms`
        sendTelegramNotification(message).catch(err => console.error('[reset-credits] Telegram failed:', err))

        // Send renewal emails in background — stagger to avoid Resend rate limits
        // (fire-and-forget: don't block the cron response)
        if (resetUsers.length > 0) {
            Promise.resolve()
                .then(async () => {
                    for (const user of resetUsers) {
                        if (!user.email) continue
                        try {
                            await sendCreditsRenewedEmail(
                                user.email,
                                user.name ?? '',
                                user.plan === 'pro' ? 'pro' : 'free',
                                user.locale ?? 'en'
                            )
                        } catch (emailErr) {
                            console.error(`[cron/reset-credits] Email failed for ${user.email}:`, emailErr)
                        }
                        // 150ms gap between emails to respect Resend rate limits
                        await new Promise(r => setTimeout(r, 150))
                    }
                    console.log('[cron/reset-credits] Email batch complete')
                })
                .catch(err => console.error('[cron/reset-credits] Email batch failed:', err))
        }

        return NextResponse.json({
            ok: true,
            usersReset: resetUsers.length,
            durationMs: duration,
            timestamp: new Date().toISOString(),
        })
    } catch (error) {
        const duration = Date.now() - startTime
        const errorMsg = error instanceof Error ? error.message : String(error)
        console.error(`[cron/reset-credits] FAILED after ${duration}ms:`, errorMsg)

        const message = `❌ <b>reset-credits cron FAILED</b>\n${errorMsg.slice(0, 100)}`
        sendTelegramNotification(message).catch(err => console.error('[reset-credits] Telegram failed:', err))

        return NextResponse.json(
            {
                error: 'Reset failed',
                details: errorMsg,
                timestamp: new Date().toISOString(),
            },
            { status: 500 }
        )
    }
}
