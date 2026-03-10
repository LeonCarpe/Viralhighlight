import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { stripe } from '@/lib/stripe'
import { sql } from '@/lib/db'

export async function POST(request: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const { priceId, locale = 'en' } = body as { priceId: string; locale?: string }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL!

    let customerId = session.user.stripeCustomerId

    if (!customerId) {
        const customer = await stripe.customers.create({
            email: session.user.email,
            name: session.user.name ?? undefined,
            metadata: { userId: session.user.id },
        })
        customerId = customer.id

        await sql`
            UPDATE users SET stripe_customer_id = ${customerId} WHERE id = ${session.user.id}
        `
    }

    const checkoutSession = await stripe.checkout.sessions.create({
        customer: customerId,
        line_items: [{ price: priceId, quantity: 1 }],
        mode: 'subscription',
        success_url: `${appUrl}/${locale}/dashboard/viral-radar?checkout=success`,
        cancel_url: `${appUrl}/${locale}/pricing?checkout=cancelled`,
        subscription_data: {
            metadata: { userId: session.user.id },
        },
    })

    return NextResponse.json({ url: checkoutSession.url })
}
