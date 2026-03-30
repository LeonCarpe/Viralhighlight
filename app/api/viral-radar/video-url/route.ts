import { NextRequest, NextResponse } from 'next/server'

/**
 * GET /api/viral-radar/video-url?shortcode=ABC123
 *
 * Proxies to instagram-service /video-url/:shortcode to get a fresh CDN
 * video URL for an Instagram reel, given its shortcode.
 *
 * Returns: { video_url: "https://scontent.cdninstagram.com/..." }
 *
 * CDN URLs from Instagram are NOT IP-locked — they only expire after ~24h.
 * Fetching fresh on hover ensures the URL is always valid when played.
 */
export async function GET(req: NextRequest) {
    const shortcode = req.nextUrl.searchParams.get('shortcode')?.trim()

    if (!shortcode || !/^[A-Za-z0-9_-]{6,30}$/.test(shortcode)) {
        return NextResponse.json({ error: 'Missing or invalid shortcode' }, { status: 400 })
    }

    const serviceUrl = process.env.INSTAGRAM_SERVICE_URL
    if (!serviceUrl) {
        return NextResponse.json({ error: 'INSTAGRAM_SERVICE_URL not configured' }, { status: 503 })
    }

    try {
        const base   = serviceUrl.replace(/\/$/, '')
        const secret = process.env.INSTAGRAM_SERVICE_SECRET ?? ''
        const headers: Record<string, string> = {}
        if (secret) headers['Authorization'] = `Bearer ${secret}`

        const res = await fetch(`${base}/video-url/${encodeURIComponent(shortcode)}`, {
            headers,
            signal: AbortSignal.timeout(10_000),
        })

        const data = await res.json()

        if (!res.ok) {
            return NextResponse.json(data, { status: res.status })
        }

        return NextResponse.json(data)
    } catch (err) {
        console.error('[video-url]', err)
        return NextResponse.json({ error: 'Failed to resolve video URL' }, { status: 502 })
    }
}
