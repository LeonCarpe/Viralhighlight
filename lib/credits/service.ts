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
        SELECT credits_remaining, pack_credits, credits_used, credits_reset_at, plan
        FROM users WHERE id = ${userId}
    `
    if (!rows[0]) throw new Error('User not found')
    return {
        remaining: rows[0].credits_remaining + rows[0].pack_credits,
        used: rows[0].credits_used,
        resetAt: new Date(rows[0].credits_reset_at),
        plan: rows[0].plan,
    }
}

function assertValidCost(cost: number): void {
    // Negative costs would mint credits; fractional/NaN/Infinity corrupt integer balances
    if (!Number.isInteger(cost) || cost <= 0) throw new Error(`Invalid credit amount: ${cost}`)
}

export async function checkAndDeductCredits(
    userId: string,
    cost: number,
    tool: string,
    modelUsed: string
): Promise<{ ok: boolean; remaining: number }> {
    assertValidCost(cost)
    if (!userId || !userId.trim()) throw new Error('Invalid userId')

    // Atomic check + deduct in a single query to avoid race conditions
    // Monthly credits are spent first, then the pack balance
    const rows = await sql`
        UPDATE users
        SET
            credits_remaining = CASE WHEN credits_remaining >= ${cost} THEN credits_remaining - ${cost} ELSE 0 END,
            pack_credits      = CASE WHEN credits_remaining >= ${cost} THEN pack_credits
                                     ELSE pack_credits - (${cost} - credits_remaining) END,
            credits_used      = credits_used + ${cost},
            updated_at        = NOW()
        WHERE id = ${userId}
          AND credits_remaining + pack_credits >= ${cost}
        RETURNING credits_remaining + pack_credits AS remaining
    `

    if (rows.length === 0) {
        // Not enough credits
        const current = await sql`SELECT credits_remaining + pack_credits AS remaining FROM users WHERE id = ${userId}`
        return { ok: false, remaining: current[0]?.remaining ?? 0 }
    }

    // Log the usage; if it fails, give the credits back so a failed log never costs the user
    try {
        await sql`
            INSERT INTO usage_log (user_id, action, tool, credits_cost, model_used)
            VALUES (${userId}, 'generate', ${tool}, ${cost}, ${modelUsed})
        `
    } catch (err) {
        await refundCredits(userId, cost).catch((refundErr: unknown) =>
            console.error('[Credits] Refund after usage_log failure failed for user', userId, refundErr)
        )
        throw err
    }

    return { ok: true, remaining: rows[0].remaining }
}

// Refunds go to the monthly balance: the deduction doesn't record which balance paid for it
export async function refundCredits(userId: string, cost: number): Promise<void> {
    assertValidCost(cost)
    await sql`
        UPDATE users
        SET credits_remaining = credits_remaining + ${cost}, credits_used = GREATEST(credits_used - ${cost}, 0), updated_at = NOW()
        WHERE id = ${userId}
    `
}

// Single statement: the purchase row and the balance change succeed or fail together.
// ON CONFLICT makes a retried webhook for the same Checkout session a no-op.
export async function grantCreditPack(stripeSessionId: string, userId: string, credits: number): Promise<boolean> {
    // An empty session id would collapse every purchase onto one idempotency key
    if (!stripeSessionId) throw new Error('Invalid Stripe session id')
    assertValidCost(credits)
    const rows = await sql`
        WITH inserted AS (
            INSERT INTO credit_pack_purchases (stripe_session_id, user_id, credits)
            VALUES (${stripeSessionId}, ${userId}, ${credits})
            ON CONFLICT (stripe_session_id) DO NOTHING
            RETURNING user_id
        )
        UPDATE users
        SET pack_credits = pack_credits + ${credits}, updated_at = NOW()
        WHERE id IN (SELECT user_id FROM inserted)
        RETURNING id
    `
    return rows.length > 0
}

export interface ResetUser {
    id: string
    email: string
    name: string
    plan: 'free' | 'pro'
    locale: string
}

export async function resetMonthlyCredits(): Promise<ResetUser[]> {
    // Advance each user's reset date by whole 30-day periods from their previous reset (until it is in the future),
    // preserving their signup anniversary (not tied to the 1st of the month).
    // Free users with a pack balance are skipped: no monthly allowance until the pack is spent.
    // Pro subscribers always get the allowance they pay for.
    const result = await sql`
        UPDATE users
        SET
            credits_remaining = CASE WHEN plan = 'pro' THEN ${PRO_MONTHLY_CREDITS}::integer ELSE ${FREE_MONTHLY_CREDITS}::integer END,
            credits_used      = 0,
            credits_reset_at  = credits_reset_at + interval '30 days'
                * (FLOOR(EXTRACT(EPOCH FROM (NOW() - credits_reset_at)) / 2592000) + 1)::double precision,
            updated_at        = NOW()
        WHERE credits_reset_at <= NOW()
          AND (pack_credits = 0 OR plan = 'pro')
        RETURNING id, email, name, plan, locale
    `
    return result as unknown as ResetUser[]
}
