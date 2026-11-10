// Credit cost per tool slug
export const TOOL_CREDIT_COST: Record<string, number> = {
    // Hooks & Hashtags (4 credits)
    'hook-generator': 4,
    'hashtag-generator': 4,
    'caption-generator': 4,
    'title-generator': 4,
    'bio-generator': 4,
    'username-generator': 4,
    'cta-generator': 4,
    'emoji-generator': 4,
    'tiktok-hook-generator': 4,
    'instagram-hashtag-generator': 4,
    'youtube-shorts-hook-generator': 4,
    'facebook-hashtag-generator': 4,
    'linkedin-hashtag-generator': 4,

    // Ideas & Planning (8 credits)
    'video-ideas': 8,
    'niche-finder': 8,
    'video-predictor': 8,
    'youtube-shorts-video-ideas': 8,
    'tiktok-video-ideas': 8,
    'instagram-video-ideas': 8,
    'viral-library-ideas': 8,
    'trend-ideas': 8,

    // Analysis & Research (16 credits)
    'viral-trend-detector': 16,
    'profile-analyzer': 16,
    'viral-video-analyzer': 16,
    'competitor-analyzer': 16,
    'content-gap-analyzer': 16,

    // Long-form / Scripts (20 credits)
    'script-generator': 20,
}

export const DEFAULT_CREDIT_COST = 4
export const FREE_MONTHLY_CREDITS = 50
export const PRO_MONTHLY_CREDITS = 1000

// One-time credit pack (Stripe one-time price). Credits never expire and
// are spent only after the monthly allowance; the monthly reset is paused while a pack balance exists.
export const CREDIT_PACK_PRICE_ID = 'price_1T9UC00W42iTwDzWOmMcGDp0'
export const CREDIT_PACK_AMOUNT = 1000

export function getCreditCost(toolSlug: string): number {
    return Object.hasOwn(TOOL_CREDIT_COST, toolSlug) ? TOOL_CREDIT_COST[toolSlug] : DEFAULT_CREDIT_COST
}
