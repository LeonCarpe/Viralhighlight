// Credit cost per tool slug
export const TOOL_CREDIT_COST: Record<string, number> = {
    // Hooks & Hashtags (2 credits)
    'hook-generator': 2,
    'hashtag-generator': 2,
    'caption-generator': 2,
    'title-generator': 2,
    'bio-generator': 2,
    'username-generator': 2,
    'cta-generator': 2,
    'emoji-generator': 2,
    'tiktok-hook-generator': 2,
    'instagram-hashtag-generator': 2,
    'youtube-shorts-hook-generator': 2,
    'facebook-hashtag-generator': 2,
    'linkedin-hashtag-generator': 2,

    // Ideas & Planning (4 credits)
    'video-ideas': 4,
    'niche-finder': 4,
    'video-predictor': 4,
    'youtube-shorts-video-ideas': 4,
    'tiktok-video-ideas': 4,
    'instagram-video-ideas': 4,

    // Analysis & Research (8 credits)
    'viral-trend-detector': 8,
    'profile-analyzer': 8,
    'viral-video-analyzer': 8,
    'competitor-analyzer': 8,
    'content-gap-analyzer': 8,

    // Long-form / Scripts (10 credits)
    'script-generator': 10,
}

export const DEFAULT_CREDIT_COST = 2
export const FREE_MONTHLY_CREDITS = 50
export const PRO_MONTHLY_CREDITS = 1000

export function getCreditCost(toolSlug: string): number {
    return TOOL_CREDIT_COST[toolSlug] ?? DEFAULT_CREDIT_COST
}
