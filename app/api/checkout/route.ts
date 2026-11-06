import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'

export async function POST(req: NextRequest) {
    try {
        const { amount } = await req.json()

        if (!amount || amount < 1) {
            return NextResponse.json({ error: 'Invalid amount' }, { status: 400 })
        }

        if (!process.env.STRIPE_SECRET_KEY) {
            return NextResponse.json({ error: 'Stripe not configured' }, { status: 500 })
        }

        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: 'eur',
                        product_data: {
                            name: 'Donation to ViralHighlight',
                        },
                        unit_amount: amount * 100,
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            success_url: `${process.env.NEXT_PUBLIC_APP_URL}/donate/success`,
            cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/donate/cancel`,
        })

        return NextResponse.json({ sessionId: session.id })
    } catch (err) {
        console.error('Checkout error:', err)
        return NextResponse.json({ error: 'Failed to create checkout session' }, { status: 500 })
    }
}
