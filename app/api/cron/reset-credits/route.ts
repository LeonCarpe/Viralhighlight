import { NextRequest, NextResponse } from 'next/server'
import { resetMonthlyCredits } from '@/lib/credits/service'
import { sendCreditsRenewedEmail } from '@/lib/email'

export async function GET(request: NextRequest) {
    // Verify cron secret to prevent unauthorized calls
    const authHeader = request.headers.get('authorization')
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const resetUsers = await resetMonthlyCredits()

        // Send renewal emails in background — stagger to avoid Resend rate limits
        // (fire-and-forget: don't block the cron response)
        if (resetUsers.length > 0) {
            Promise.resolve().then(async () => {
                for (const user of resetUsers) {
                    if (!user.email) continue
                    await sendCreditsRenewedEmail(
                        user.email,
                        user.name ?? '',
                        user.plan === 'pro' ? 'pro' : 'free',
                        user.locale ?? 'en',
                    )
                    // 150ms gap between emails to respect Resend rate limits
                    await new Promise(r => setTimeout(r, 150))
                }
            }).catch(err => console.error('[cron/reset-credits] Email batch failed:', err))
        }

        return NextResponse.json({
            ok: true,
            usersReset: resetUsers.length,
            timestamp: new Date().toISOString(),
        })
    } catch (error) {
        console.error('Credit reset error:', error)
        return NextResponse.json({ error: 'Reset failed' }, { status: 500 })
    }
}
