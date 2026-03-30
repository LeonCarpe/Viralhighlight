import { NextRequest, NextResponse } from 'next/server'

/**
 * GET /api/viral-radar/video-url?shortcode=ABC123
 *
 * Returns a fresh CDN video URL for an Instagram reel.
 *
 * Resolution order:
 *   1. instagram-service /video-url/:shortcode (mobile API, requires cookies)
 *   2. OG meta tag from Instagram page (no auth needed — uses facebookexternalhit UA)
 *
 * CDN URLs from Instagram are NOT IP-locked — only time-limited (~24h).
 */

/** Extracts the CDN video URL from an Instagram reel's OG meta tags. */
async function resolveViaOgMeta(shortcode: string): Promise<string | null> {
    try {
        const url = `https://www.instagram.com/reel/${shortcode}/`
        const res = await fetch(url, {
            headers: {
                // Facebook's crawler UA — Instagram serves full OG tags to it
                'User-Agent': 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
                'Accept': 'text/html,application/xhtml+xml',
                'Accept-Language': 'en-US,en;q=0.9',
            },
            signal: AbortSignal.timeout(8_000),
        })
        if (!res.ok) return null

        const html = await res.text()

        const m =
            html.match(/<meta property="og:video:secure_url" content="([^"]+)"/) ??
            html.match(/<meta property="og:video" content="([^"]+)"/)

        if (m?.[1]) return m[1].replace(/&amp;/g, '&')
    } catch { /* silent */ }
    return null
}

export async function GET(req: NextRequest) {
    const shortcode = req.nextUrl.searchParams.get('shortcode')?.trim()

    if (!shortcode || !/^[A-Za-z0-9_-]{6,30}$/.test(shortcode)) {
        return NextResponse.json({ error: 'Missing or invalid shortcode' }, { status: 400 })
    }

    // ── Method 1: instagram-service (mobile API, full quality) ───────────────
    const serviceUrl = process.env.INSTAGRAM_SERVICE_URL
    if (serviceUrl) {
        try {
            const base   = serviceUrl.replace(/\/$/, '')
            const secret = process.env.INSTAGRAM_SERVICE_SECRET ?? ''
            const headers: Record<string, string> = {}
            if (secret) headers['Authorization'] = `Bearer ${secret}`

            const res = await fetch(`${base}/video-url/${encodeURIComponent(shortcode)}`, {
                headers,
                signal: AbortSignal.timeout(8_000),
            })

            if (res.ok) {
                const data = await res.json() as Record<string, unknown>
                if (data.video_url) return NextResponse.json(data)
            }
        } catch { /* fall through to OG meta */ }
    }

    // ── Method 2: OG meta tag (no auth, works even without instagram-service) ─
    const video_url = await resolveViaOgMeta(shortcode)
    if (video_url) {
        return NextResponse.json({ video_url, shortcode, method: 'og_meta' })
    }

    return NextResponse.json({ error: 'Could not resolve video URL' }, { status: 404 })
}
