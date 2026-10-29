import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { sql } from '@/lib/db'
import { CREDIT_PACK_AMOUNT, PRO_MONTHLY_CREDITS } from '@/lib/credits/config'
import { grantCreditPack } from '@/lib/credits/service'
import type Stripe from 'stripe'

const PRO_STATUSES: Stripe.Subscription.Status[] = ['active', 'trialing']

async function handleCreditPackSession(session: Stripe.Checkout.Session) {
    const userId = session.metadata?.userId
    if (session.payment_status !== 'paid' || !userId) {
        console.warn('[stripe] credit pack session not granted', session.id, session.payment_status, Boolean(userId))
        return
    }
    const granted = await grantCreditPack(session.id, userId, CREDIT_PACK_AMOUNT)
    console.log('[stripe] credit pack', session.id, granted ? 'granted' : 'already granted')
}

// subscription_data.metadata from checkout lands on the subscription; the customer lookup covers older ones
async function resolveUserId(sub: Stripe.Subscription, customerId: string): Promise<string | null> {
    if (sub.metadata?.userId) return sub.metadata.userId
    const rows = await sql`SELECT id FROM users WHERE stripe_customer_id = ${customerId} LIMIT 1`
    return (rows[0]?.id as string | undefined) ?? null
}

// Re-reads the subscription from Stripe so out-of-order events can't apply stale state.
// Idempotent: the row is upserted and the Pro allowance is granted only on the free → pro transition.
async function syncSubscription(subscriptionId: string) {
    const sub = await stripe.subscriptions.retrieve(subscriptionId)
    const customerId = typeof sub.customer === 'string' ? sub.customer : sub.customer.id
    const userId = await resolveUserId(sub, customerId)
    if (!userId) {
        console.error('[stripe] subscription has no matching user', sub.id, customerId)
        return
    }

    const plan = PRO_STATUSES.includes(sub.status) ? 'pro' : 'free'
    const periodStart = new Date(sub.current_period_start * 1000).toISOString()
    const periodEnd = new Date(sub.current_period_end * 1000).toISOString()

    await sql`
        INSERT INTO subscriptions (user_id, stripe_subscription_id, stripe_customer_id, plan, status, current_period_start, current_period_end)
        VALUES (${userId}, ${sub.id}, ${customerId}, ${plan}, ${sub.status}, ${periodStart}, ${periodEnd})
        ON CONFLICT (stripe_subscription_id) DO UPDATE
        SET plan = EXCLUDED.plan, status = EXCLUDED.status,
            current_period_start = EXCLUDED.current_period_start, current_period_end = EXCLUDED.current_period_end,
            updated_at = NOW()
    `

    if (plan === 'pro') {
        await sql`
            UPDATE users
            SET plan = 'pro', stripe_customer_id = ${customerId},
                credits_remaining = GREATEST(credits_remaining, ${PRO_MONTHLY_CREDITS}::integer),
                credits_reset_at = NOW() + interval '30 days', updated_at = NOW()
            WHERE id = ${userId} AND plan <> 'pro'
        `
    } else {
        await sql`UPDATE users SET plan = 'free', updated_at = NOW() WHERE id = ${userId}`
    }
    console.log('[stripe] subscription synced', sub.id, sub.status, plan)
}

export async function POST(request: NextRequest) {
    const body = await request.text()
    const signature = request.headers.get('stripe-signature')

    if (!signature) {
        return NextResponse.json({ error: 'Missing stripe-signature header' }, { status: 400 })
    }

    let event: Stripe.Event

    try {
        event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!)
    } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error'
        return NextResponse.json({ error: `Webhook error: ${message}` }, { status: 400 })
    }

    switch (event.type) {
        case 'checkout.session.completed': {
            const session = event.data.object as Stripe.Checkout.Session

            if (session.mode === 'payment' && session.metadata?.kind === 'credit_pack') {
                // Async methods (SEPA, Bancontact...) complete as 'unpaid'; checkout.session.async_payment_succeeded grants them
                await handleCreditPackSession(session)
                break
            }

            if (session.mode === 'subscription' && session.subscription) {
                const subscriptionId =
                    typeof session.subscription === 'string' ? session.subscription : session.subscription.id
                await syncSubscription(subscriptionId)
            }
            break
        }

        case 'checkout.session.async_payment_succeeded': {
            await handleCreditPackSession(event.data.object as Stripe.Checkout.Session)
            break
        }

        case 'customer.subscription.created':
        case 'customer.subscription.updated':
        case 'customer.subscription.deleted': {
            await syncSubscription((event.data.object as Stripe.Subscription).id)
            break
        }
    }

    return NextResponse.json({ received: true })
}
