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

/** Try fetching the page with different User-Agents and extract og:video or JSON video_url. */
async function resolveViaPage(url: string, ua: string): Promise<string | null> {
    try {
        const res = await fetch(url, {
            headers: {
                'User-Agent': ua,
                'Accept': 'text/html,application/xhtml+xml',
                'Accept-Language': 'en-US,en;q=0.9',
            },
            signal: AbortSignal.timeout(8_000),
        })
        if (!res.ok) return null
        const html = await res.text()

        // OG meta tags (bots get these)
        const ogMatch =
            html.match(/<meta property="og:video:secure_url" content="([^"]+)"/) ??
            html.match(/<meta property="og:video" content="([^"]+)"/)
        if (ogMatch?.[1]) return ogMatch[1].replace(/&amp;/g, '&')

        // JSON blob inside embed/page scripts — Instagram embeds contain video_url in JS data
        const jsonMatch = html.match(/"video_url"\s*:\s*"(https:\/\/[^"]+\.mp4[^"]*)"/)
        if (jsonMatch?.[1]) return jsonMatch[1].replace(/\\u0026/g, '&').replace(/\\/g, '')
    } catch { /* silent */ }
    return null
}

/** Extracts the CDN video URL for an Instagram reel. Tries multiple methods. */
async function resolveViaOgMeta(shortcode: string): Promise<string | null> {
    const reelUrl  = `https://www.instagram.com/reel/${shortcode}/`
    const embedUrl = `https://www.instagram.com/reel/${shortcode}/embed/captioned/`

    // Try OG meta with Facebook bot UA on the reel page
    const ogResult = await resolveViaPage(reelUrl, 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)')
    if (ogResult) return ogResult

    // Try the embed page — Instagram serves video data to all UAs without requiring login
    const embedResult = await resolveViaPage(embedUrl, 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)')
    if (embedResult) return embedResult

    // Last resort: embed page with a regular browser UA (sometimes returns JSON data)
    const embedResult2 = await resolveViaPage(embedUrl, 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36')
    return embedResult2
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
