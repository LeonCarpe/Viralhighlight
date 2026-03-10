import { NextRequest, NextResponse } from 'next/server'
import { resetMonthlyCredits } from '@/lib/credits/service'

export async function GET(request: NextRequest) {
    // Verify cron secret to prevent unauthorized calls
    const authHeader = request.headers.get('authorization')
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const resetCount = await resetMonthlyCredits()
        return NextResponse.json({
            ok: true,
            usersReset: resetCount,
            timestamp: new Date().toISOString(),
        })
    } catch (error) {
        console.error('Credit reset error:', error)
        return NextResponse.json({ error: 'Reset failed' }, { status: 500 })
    }
}
