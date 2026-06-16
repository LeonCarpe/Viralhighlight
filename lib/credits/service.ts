import { sql } from '@/lib/db'
import { FREE_MONTHLY_CREDITS, PRO_MONTHLY_CREDITS } from './config'

export interface CreditInfo {
    remaining: number
    used: number
    resetAt: Date
    plan: string
}

export async function getCredits(userId: string): Promise<CreditInfo> {
    const rows = await sql`
        SELECT credits_remaining, credits_used, credits_reset_at, plan
        FROM users WHERE id = ${userId}
    `
    if (!rows[0]) throw new Error('User not found')
    return {
        remaining: rows[0].credits_remaining,
        used: rows[0].credits_used,
        resetAt: new Date(rows[0].credits_reset_at),
        plan: rows[0].plan,
    }
}

export async function checkAndDeductCredits(
    userId: string,
    cost: number,
    tool: string,
    modelUsed: string
): Promise<{ ok: boolean; remaining: number }> {
    // Atomic check + deduct in a single query to avoid race conditions
    const rows = await sql`
        UPDATE users
        SET
            credits_remaining = credits_remaining - ${cost},
            credits_used      = credits_used + ${cost},
            updated_at        = NOW()
        WHERE id = ${userId}
          AND credits_remaining >= ${cost}
        RETURNING credits_remaining
    `

    if (rows.length === 0) {
        // Not enough credits
        const current = await sql`SELECT credits_remaining FROM users WHERE id = ${userId}`
        return { ok: false, remaining: current[0]?.credits_remaining ?? 0 }
    }

    // Log the usage
    await sql`
        INSERT INTO usage_log (user_id, action, tool, credits_cost, model_used)
        VALUES (${userId}, 'generate', ${tool}, ${cost}, ${modelUsed})
    `

    return { ok: true, remaining: rows[0].credits_remaining }
}

export interface ResetUser {
    id: string
    email: string
    name: string
    plan: 'free' | 'pro'
    locale: string
}

export async function resetMonthlyCredits(): Promise<ResetUser[]> {
    // Advance each user's reset date by exactly 30 days from their previous reset,
    // preserving their signup anniversary (not tied to the 1st of the month).
    const result = await sql`
        UPDATE users
        SET
            credits_remaining = CASE WHEN plan = 'pro' THEN ${PRO_MONTHLY_CREDITS}::integer ELSE ${FREE_MONTHLY_CREDITS}::integer END,
            credits_used      = 0,
            credits_reset_at  = credits_reset_at + interval '30 days',
            updated_at        = NOW()
        WHERE credits_reset_at <= NOW()
        RETURNING id, email, name, plan, locale
    `
    return result as unknown as ResetUser[]
}
