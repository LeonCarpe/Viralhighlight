/**
 * Neon-backed cache for Instagram account data and posts.
 * Prevents redundant RapidAPI calls and stays within rate limits.
 *
 * TTL strategy:
 *   account  — 60 minutes (follower counts change slowly)
 *   posts    — 30 minutes (new posts are infrequent)
 */
import { sql } from '@/lib/db'
import type { ScrapedInstagramAccount, ScrapedInstagramPost } from '../types'

const ACCOUNT_TTL_MINUTES = 60
const POSTS_TTL_MINUTES = 30

/** Returns cached account data if fresh, otherwise null */
export async function getCachedAccount(username: string): Promise<ScrapedInstagramAccount | null> {
    try {
        const rows = await sql`
            SELECT data, fetched_at
            FROM viral_accounts
            WHERE platform = 'instagram' AND username = ${username.toLowerCase()}
            LIMIT 1
        `
        if (!rows.length) return null

        const ageMinutes = (Date.now() - new Date(rows[0].fetched_at).getTime()) / 60_000
        if (ageMinutes > ACCOUNT_TTL_MINUTES) return null

        return rows[0].data as ScrapedInstagramAccount
    } catch {
        return null
    }
}

/** Upserts account data into the cache */
export async function setCachedAccount(account: ScrapedInstagramAccount): Promise<void> {
    try {
        await sql`
            INSERT INTO viral_accounts (platform, username, data, fetched_at)
            VALUES ('instagram', ${account.username.toLowerCase()}, ${JSON.stringify(account)}, NOW())
            ON CONFLICT (platform, username) DO UPDATE SET
                data = EXCLUDED.data,
                fetched_at = NOW()
        `
    } catch { /* non-critical */ }
}

/** Returns cached posts if fresh, otherwise null */
export async function getCachedPosts(username: string): Promise<ScrapedInstagramPost[] | null> {
    try {
        const rows = await sql`
            SELECT posts_data, fetched_at
            FROM viral_accounts
            WHERE platform = 'instagram' AND username = ${username.toLowerCase()}
            LIMIT 1
        `
        if (!rows.length || !rows[0].posts_data) return null

        const ageMinutes = (Date.now() - new Date(rows[0].fetched_at).getTime()) / 60_000
        if (ageMinutes > POSTS_TTL_MINUTES) return null

        return rows[0].posts_data as ScrapedInstagramPost[]
    } catch {
        return null
    }
}

/** Updates the cached posts list for an account */
export async function setCachedPosts(username: string, posts: ScrapedInstagramPost[]): Promise<void> {
    try {
        await sql`
            UPDATE viral_accounts
            SET posts_data = ${JSON.stringify(posts)}, fetched_at = NOW()
            WHERE platform = 'instagram' AND username = ${username.toLowerCase()}
        `
    } catch { /* non-critical */ }
}
