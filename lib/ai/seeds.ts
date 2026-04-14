export interface SeedAccount {
    platform: 'tiktok' | 'instagram' | 'youtube'
    username: string
    niche: string
}

export const GLOBAL_SEED_ACCOUNTS: SeedAccount[] = [
    // Business & SaaS
    { platform: 'tiktok', username: 'alexhormozi', niche: 'business' },
    { platform: 'instagram', username: 'ecomking', niche: 'business' },
    { platform: 'youtube', username: 'GaryVee', niche: 'business' },

    // Tech & AI
    { platform: 'tiktok', username: 'aiexplained', niche: 'tech' },
    { platform: 'instagram', username: 'the.ai.guy', niche: 'tech' },
    { platform: 'youtube', username: 'MarquesBrownlee', niche: 'tech' },

    // Health & Fitness
    { platform: 'tiktok', username: 'hubermanlab', niche: 'health' },
    { platform: 'instagram', username: 'dr.jamesdinic', niche: 'health' },
    { platform: 'youtube', username: 'AthleanX', niche: 'fitness' },

    // Lifestyle & Productivity
    { platform: 'tiktok', username: 'aliabdaal', niche: 'productivity' },
    { platform: 'instagram', username: 'jamesclear', niche: 'productivity' },
    { platform: 'youtube', username: 'ThomasFrank', niche: 'productivity' },

    // Food & Cooking
    { platform: 'tiktok', username: 'gordonramsayofficial', niche: 'cooking' },
    { platform: 'instagram', username: 'joshuaweissman', niche: 'cooking' }
]
