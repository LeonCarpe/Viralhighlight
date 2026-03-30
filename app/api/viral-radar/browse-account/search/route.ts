import { NextRequest, NextResponse } from 'next/server'
import { searchUsernames } from '@/lib/search/instagram-username-cache'
import { searchYouTubeChannels } from '@/lib/social/youtube'

export const runtime = 'nodejs'

/**
 * GET /api/viral-radar/browse-account/search?q=&platform=
 *
 * Priority:
 *   1. Neon username cache (~10ms) — instant dropdown
 *   2. instagram-service /search (1-4s fallback, also upserts results into cache)
 */
export async function GET(req: NextRequest) {
    const q        = req.nextUrl.searchParams.get('q')?.trim() ?? ''
    const platform = req.nextUrl.searchParams.get('platform') ?? 'instagram'

    if (q.length < 2) return NextResponse.json([])

    // ── YouTube: search via YouTube Data API ──────────────────────────────────
    if (platform === 'youtube') {
        const results = await searchYouTubeChannels(q, 6)
        return NextResponse.json(results.map(c => ({
            username:        c.username,
            full_name:       c.full_name,
            profile_pic_url: c.profile_pic_url,
            is_verified:     false,
        })))
    }

    // ── 1. Neon cache (instant) ──────────────────────────────────────────────
    if (process.env.DATABASE_URL) {
        try {
            const cached = await searchUsernames(q, 8)
            if (cached.length > 0) {
                return NextResponse.json(cached.map(u => ({
                    id:              '',
                    username:        u.username,
                    full_name:       u.full_name,
                    profile_pic_url: u.profile_pic_url,
                    is_verified:     u.is_verified,
                    is_private:      false,
                    followers_approx: u.followers,
                })))
            }
        } catch { /* fall through to instagram-service */ }
    }

    // ── 2. instagram-service fallback ────────────────────────────────────────
    if (platform === 'instagram' && process.env.INSTAGRAM_SERVICE_URL) {
        try {
            const base   = process.env.INSTAGRAM_SERVICE_URL.replace(/\/$/, '')
            const secret = process.env.INSTAGRAM_SERVICE_SECRET ?? ''
            const headers: Record<string, string> = {}
            if (secret) headers['Authorization'] = `Bearer ${secret}`

            const res = await fetch(`${base}/search?q=${encodeURIComponent(q)}`, {
                headers,
                signal: AbortSignal.timeout(6000),
            })
            if (!res.ok) return NextResponse.json([])
            const data = await res.json() as { users?: unknown[] }
            const users = data.users ?? []

            // Cache results in background (don't block response)
            if (process.env.DATABASE_URL && Array.isArray(users) && users.length > 0) {
                import('@/lib/search/instagram-username-cache').then(({ upsertUsername }) => {
                    for (const u of users as Array<Record<string, unknown>>) {
                        if (u.username) {
                            upsertUsername({
                                username:        String(u.username),
                                full_name:       String(u.full_name ?? ''),
                                followers:       Number(u.followers_approx ?? 0),
                                is_verified:     Boolean(u.is_verified),
                                profile_pic_url: String(u.profile_pic_url ?? ''),
                            }).catch(() => {})
                        }
                    }
                }).catch(() => {})
            }

            return NextResponse.json(users)
        } catch {
            return NextResponse.json([])
        }
    }

    return NextResponse.json([])
}
