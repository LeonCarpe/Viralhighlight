/**
 * Shared types for the multi-provider scraper system.
 * Providers normalize to ScrapedInstagramAccount / ScrapedInstagramPost
 * so the cache layer and downstream consumers need zero changes.
 */

// Re-export the normalized shapes from the existing types module.
// All providers must return data in this format.
export type { ScrapedInstagramAccount, ScrapedInstagramPost } from '@/lib/social-scraper/types'

export interface ScraperProvider {
    readonly id: string
    readonly name: string
    /** Hard monthly request cap — 0 = unlimited */
    readonly monthlyLimit: number
    /** Lower = tried first */
    readonly priority: number
    isAvailable(): boolean
    getAccountData(username: string): Promise<import('@/lib/social-scraper/types').ScrapedInstagramAccount | null>
    getPosts(username: string, limit?: number): Promise<import('@/lib/social-scraper/types').ScrapedInstagramPost[]>
    getPostDetails(postId: string): Promise<import('@/lib/social-scraper/types').ScrapedInstagramPost | null>
}

export interface ProviderStats {
    providerId: string
    name: string
    requestsUsed: number
    monthlyLimit: number
    lastRequestAt: string | null
    /** True when usage ≥ 80% of limit */
    isNearLimit: boolean
    resetAt: string // first of next month ISO
    configured: boolean
}
