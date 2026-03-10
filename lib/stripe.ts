import Stripe from 'stripe'

let _stripe: Stripe | null = null

export function getStripeClient(): Stripe {
    if (!_stripe) {
        _stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
            apiVersion: '2025-02-24.acacia',
            typescript: true,
        })
    }
    return _stripe
}

// Named export for backwards compatibility — lazy evaluated
export const stripe = new Proxy({} as Stripe, {
    get(_target, prop) {
        return (getStripeClient() as unknown as Record<string | symbol, unknown>)[prop]
    },
})

export const PLANS = {
    free: {
        name: 'Free',
        priceId: null,
        limits: { dailyGenerations: 5 },
    },
    pro: {
        name: 'Pro',
        priceMonthlyId: process.env.STRIPE_PRICE_MONTHLY!,
        priceYearlyId: process.env.STRIPE_PRICE_YEARLY!,
        limits: { dailyGenerations: Infinity },
    },
} as const

export type Plan = keyof typeof PLANS
