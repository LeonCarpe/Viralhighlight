import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

/**
 * GET /api/viral-radar/browse-account/search?q=&platform=
 * Returns quick account suggestions for the search dropdown.
 * For Instagram: proxies to instagram-service /search
 * For TikTok/YouTube: returns empty (no fast search available)
 */
export async function GET(req: NextRequest) {
    const q        = req.nextUrl.searchParams.get('q')?.trim() ?? ''
    const platform = req.nextUrl.searchParams.get('platform') ?? 'instagram'

    if (q.length < 2) return NextResponse.json([])

    if (platform === 'instagram' && process.env.INSTAGRAM_SERVICE_URL) {
        try {
            const base   = process.env.INSTAGRAM_SERVICE_URL.replace(/\/$/, '')
            const secret = process.env.INSTAGRAM_SERVICE_SECRET ?? ''
            const headers: Record<string, string> = {}
            if (secret) headers['Authorization'] = `Bearer ${secret}`

            const res = await fetch(`${base}/search?q=${encodeURIComponent(q)}`, {
                headers,
                signal: AbortSignal.timeout(4000),
            })
            if (!res.ok) return NextResponse.json([])
            const data = await res.json() as { users?: unknown[] }
            return NextResponse.json(data.users ?? [])
        } catch {
            return NextResponse.json([])
        }
    }

    return NextResponse.json([])
}
