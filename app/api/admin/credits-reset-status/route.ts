import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/lib/db'
import { bearerToken, isValidSecret } from '@/lib/auth/secret'

export async function GET(request: NextRequest) {
    if (!isValidSecret(bearerToken(request), process.env.ADMIN_SECRET)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        // Get users who are overdue for credit reset (reset_at is in the past)
        const overdueUsers = await sql`
      SELECT
        id,
        email,
        name,
        plan,
        credits_remaining,
        credits_reset_at,
        created_at,
        (NOW() - credits_reset_at) as overdue_duration
      FROM users
      WHERE credits_reset_at <= NOW()
      ORDER BY credits_reset_at ASC
    `

        // Get stats: next 10 resets
        const upcomingResets = await sql`
      SELECT
        COUNT(*) as count,
        MIN(credits_reset_at) as next_reset,
        MAX(credits_reset_at) as furthest_reset
      FROM users
      WHERE credits_reset_at > NOW()
    `

        return NextResponse.json({
            status: 'ok',
            timestamp: new Date().toISOString(),
            overdueUsers: {
                count: overdueUsers.length,
                users: overdueUsers.map(u => ({
                    id: u.id,
                    email: u.email,
                    name: u.name,
                    plan: u.plan,
                    creditsRemaining: u.credits_remaining,
                    resetAt: u.credits_reset_at,
                    overdueHours: Math.round(Number(u.overdue_duration) / 3600000),
                    createdAt: u.created_at,
                })),
            },
            upcomingResets: {
                totalUsers: upcomingResets[0]?.count ?? 0,
                nextResetAt: upcomingResets[0]?.next_reset,
                furthestResetAt: upcomingResets[0]?.furthest_reset,
            },
        })
    } catch (error) {
        console.error('[admin/credits-reset-status] Error:', error)
        return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 })
    }
}
