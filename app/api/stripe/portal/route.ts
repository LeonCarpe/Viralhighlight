import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { stripe } from '@/lib/stripe'

export async function POST(request: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const { locale = 'en' } = body as { locale?: string }

    const customerId = session.user.stripeCustomerId
    if (!customerId) return NextResponse.json({ error: 'No billing account found' }, { status: 400 })

    const portalSession = await stripe.billingPortal.sessions.create({
        customer: customerId,
        return_url: `${process.env.NEXT_PUBLIC_APP_URL}/${locale}/dashboard/viral-radar`,
    })

    return NextResponse.json({ url: portalSession.url })
}
