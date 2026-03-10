import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: '2024-06-20',
    typescript: true,
})

export const PLANS = {
    free: {
        name: 'Free',
        priceId: null,
        limits: { dailyGenerations: 5 },
    },
    pro: {
        name: 'Pro',
        priceMonthlyId: process.env.STRIPE_PRICE_PRO_MONTHLY!,
        priceYearlyId: process.env.STRIPE_PRICE_PRO_YEARLY!,
        limits: { dailyGenerations: Infinity },
    },
} as const

export type Plan = keyof typeof PLANS
