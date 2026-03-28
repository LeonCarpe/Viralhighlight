/**
 * Instagram username cache backed by Neon (Postgres).
 *
 * - searchUsernames(): sub-20ms prefix + trigram search for the dropdown
 * - upsertUsername(): called after every successful account analysis
 */

import { sql } from '@/lib/db'

export interface CachedUsername {
    username: string
    full_name: string
    followers: number
    is_verified: boolean
    profile_pic_url: string
}

/**
 * Fast username search: prefix match first, then fuzzy trigram.
 * Returns up to `limit` results sorted by followers DESC.
 */
export async function searchUsernames(query: string, limit = 8): Promise<CachedUsername[]> {
    const q = query.replace(/^@/, '').trim().toLowerCase()
    if (q.length < 2) return []

    try {
        const rows = await sql`
            SELECT username, full_name, followers, is_verified, profile_pic_url
            FROM instagram_usernames
            WHERE username ILIKE ${q + '%'}
               OR full_name ILIKE ${'%' + q + '%'}
            ORDER BY
                CASE WHEN username = ${q} THEN 0
                     WHEN username ILIKE ${q + '%'} THEN 1
                     ELSE 2
                END,
                followers DESC
            LIMIT ${limit}
        `
        return rows as CachedUsername[]
    } catch (e) {
        console.warn('[username-cache] search failed:', (e as Error).message)
        return []
    }
}

/**
 * Upsert a username after a successful account analysis.
 * Updates followers/pic/verified if the username already exists.
 */
export async function upsertUsername(data: {
    username: string
    full_name?: string
    followers?: number
    is_verified?: boolean
    profile_pic_url?: string
    platform?: string
}): Promise<void> {
    const u = data.username.replace(/^@/, '').trim().toLowerCase()
    if (!u) return

    try {
        await sql`
            INSERT INTO instagram_usernames (username, full_name, followers, is_verified, profile_pic_url, platform, last_searched)
            VALUES (
                ${u},
                ${data.full_name ?? ''},
                ${data.followers ?? 0},
                ${data.is_verified ?? false},
                ${data.profile_pic_url ?? ''},
                ${data.platform ?? 'instagram'},
                NOW()
            )
            ON CONFLICT (username) DO UPDATE SET
                full_name       = EXCLUDED.full_name,
                followers       = GREATEST(instagram_usernames.followers, EXCLUDED.followers),
                is_verified     = EXCLUDED.is_verified,
                profile_pic_url = CASE WHEN EXCLUDED.profile_pic_url != '' THEN EXCLUDED.profile_pic_url ELSE instagram_usernames.profile_pic_url END,
                last_searched   = NOW()
        `
    } catch (e) {
        console.warn('[username-cache] upsert failed:', (e as Error).message)
    }
}
