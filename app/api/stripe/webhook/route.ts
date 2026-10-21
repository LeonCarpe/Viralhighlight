import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { sql } from '@/lib/db'
import { CREDIT_PACK_AMOUNT } from '@/lib/credits/config'
import { grantCreditPack } from '@/lib/credits/service'
import type Stripe from 'stripe'

export async function POST(request: NextRequest) {
    const body = await request.text()
    const signature = request.headers.get('stripe-signature')

    if (!signature) {
        return NextResponse.json({ error: 'Missing stripe-signature header' }, { status: 400 })
    }

    let event: Stripe.Event

    try {
        event = stripe.webhooks.constructEvent(
            body,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET!
        )
    } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error'
        return NextResponse.json({ error: `Webhook error: ${message}` }, { status: 400 })
    }

    switch (event.type) {
        case 'checkout.session.completed': {
            const session = event.data.object as Stripe.Checkout.Session

            if (session.mode === 'payment' && session.metadata?.kind === 'credit_pack') {
                if (session.payment_status === 'paid' && session.metadata.userId) {
                    await grantCreditPack(session.id, session.metadata.userId, CREDIT_PACK_AMOUNT)
                }
                break
            }

            const userId = ((session as unknown as { subscription_data?: { metadata?: { userId?: string } } }).subscription_data)?.metadata?.userId
            const subscriptionId = session.subscription as string

            if (userId && subscriptionId) {
                const sub = await stripe.subscriptions.retrieve(subscriptionId)
                const subAny = sub as unknown as { current_period_start: number; current_period_end: number }
                await sql`
                    INSERT INTO subscriptions (user_id, stripe_subscription_id, stripe_customer_id, plan, status, current_period_start, current_period_end)
                    VALUES (${userId}, ${subscriptionId}, ${session.customer as string}, 'pro', ${sub.status},
                        ${new Date(subAny.current_period_start * 1000).toISOString()},
                        ${new Date(subAny.current_period_end * 1000).toISOString()})
                    ON CONFLICT (stripe_subscription_id) DO UPDATE
                    SET status = EXCLUDED.status, current_period_end = EXCLUDED.current_period_end
                `
                await sql`UPDATE users SET plan = 'pro', stripe_customer_id = ${session.customer as string} WHERE id = ${userId}`
            }
            break
        }

        case 'customer.subscription.updated': {
            const sub = event.data.object as Stripe.Subscription
            const userId = sub.metadata?.userId
            if (userId) {
                const isActive = ['active', 'trialing'].includes(sub.status)
                const plan = isActive ? 'pro' : 'free'
                const subAny = sub as unknown as { current_period_start: number; current_period_end: number }
                await sql`
                    UPDATE subscriptions SET status = ${sub.status}, plan = ${plan},
                        current_period_end = ${new Date(subAny.current_period_end * 1000).toISOString()}
                    WHERE stripe_subscription_id = ${sub.id}
                `
                await sql`UPDATE users SET plan = ${plan} WHERE id = ${userId}`
            }
            break
        }

        case 'customer.subscription.deleted': {
            const sub = event.data.object as Stripe.Subscription
            const userId = sub.metadata?.userId
            if (userId) {
                await sql`UPDATE subscriptions SET status = 'canceled', plan = 'free' WHERE stripe_subscription_id = ${sub.id}`
                await sql`UPDATE users SET plan = 'free' WHERE id = ${userId}`
            }
            break
        }
    }

    return NextResponse.json({ received: true })
}
