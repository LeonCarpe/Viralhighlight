import { NextRequest, NextResponse } from 'next/server'

/**
 * GET /api/viral-radar/video-url?shortcode=ABC123
 *
 * Returns a fresh CDN video URL for an Instagram reel.
 *
 * Resolution order (run in parallel for lower latency):
 *   1. instagram-service /video-url/:shortcode (mobile API, requires cookies)
 *   2. OG meta / embed page from Instagram (no auth, runs from Vercel)
 *
 * CDN URLs from Instagram are NOT IP-locked — only time-limited (~24h).
 */

/** Decode JSON-escaped and HTML-encoded characters in a URL. */
function decodeUrl(s: string): string {
    return s
        .replace(/\\u0026/g, '&')
        .replace(/\\u002F/gi, '/')
        .replace(/\\\//g, '/')
        .replace(/&amp;/g, '&')
}

/**
 * Extract a CDN video URL from an HTML page (reel page or embed page).
 *
 * NOTE: Instagram JSON in page scripts often uses backslash-escaped slashes (\/),
 * so we capture the raw string then check CDN hostname *after* decoding.
 */
function extractVideoUrl(html: string): string | null {
    // ── OG meta tags ──────────────────────────────────────────────────────────
    const og =
        html.match(/<meta property="og:video:secure_url" content="([^"]+)"/) ??
        html.match(/<meta property="og:video" content="([^"]+)"/)
    if (og?.[1]) return decodeUrl(og[1])

    // ── JSON field patterns ────────────────────────────────────────────────────
    // Don't require `https://` in the regex — JSON may escape slashes as `\/`.
    // Capture the raw value, decode it, then validate the CDN hostname.
    for (const field of ['"video_url"', '"playable_url"']) {
        const re = new RegExp(`${field}\\s*:\\s*"([^"]{15,})"`)
        const m = html.match(re)
        if (m?.[1]) {
            const decoded = decodeUrl(m[1])
            if (decoded.startsWith('http') && (decoded.includes('cdninstagram') || decoded.includes('fbcdn.net'))) {
                return decoded
            }
        }
    }

    // ── video_versions array — first entry ────────────────────────────────────
    const versions = html.match(/"video_versions"\s*:\s*\[\s*\{[^}]{0,400}"url"\s*:\s*"([^"]{15,})"/)
    if (versions?.[1]) {
        const decoded = decodeUrl(versions[1])
        if (decoded.startsWith('http') && (decoded.includes('cdninstagram') || decoded.includes('fbcdn.net'))) {
            return decoded
        }
    }

    // ── <video src> attribute ──────────────────────────────────────────────────
    const videoSrc = html.match(/<video[^>]{0,300}src="([^"]{15,})"/)
    if (videoSrc?.[1]) {
        const decoded = decodeUrl(videoSrc[1])
        if (decoded.startsWith('http') && (decoded.includes('cdninstagram') || decoded.includes('fbcdn.net'))) {
            return decoded
        }
    }

    return null
}

/** Fetch a URL with the given UA and extract a CDN video URL from the HTML response. */
async function tryFetch(url: string, ua: string, timeout = 8_000): Promise<string | null> {
    try {
        const res = await fetch(url, {
            headers: {
                'User-Agent':      ua,
                'Accept':          'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.9',
            },
            signal: AbortSignal.timeout(timeout),
        })
        if (!res.ok) return null
        return extractVideoUrl(await res.text())
    } catch { return null }
}

const FB_UA     = 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)'
const GOOGLE_UA = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'

/**
 * Resolve video URL via Instagram public pages (runs from Vercel, not fly.io).
 * Tries reel page + embed page simultaneously to minimise latency.
 */
async function resolveViaOgMeta(shortcode: string): Promise<string | null> {
    const reelUrl  = `https://www.instagram.com/reel/${shortcode}/`
    const embedUrl = `https://www.instagram.com/reel/${shortcode}/embed/captioned/`

    // Batch 1: reel page + captioned embed with Facebook bot UA (most reliable for OG meta)
    const [ogResult, embedResult] = await Promise.all([
        tryFetch(reelUrl,  FB_UA),
        tryFetch(embedUrl, FB_UA),
    ])
    if (ogResult)    return ogResult
    if (embedResult) return embedResult

    // Batch 2: Googlebot UA sometimes gets different page content
    return tryFetch(embedUrl, GOOGLE_UA)
}

/**
 * Returns first non-null result from a list of promises.
 * Fails fast as soon as any promise resolves with a value.
 */
async function firstResult(...promises: Promise<string | null>[]): Promise<string | null> {
    return Promise.any(
        promises.map(p => p.then(r => {
            if (r) return r
            return Promise.reject(new Error('null'))
        }))
    ).catch(() => null)
}

export async function GET(req: NextRequest) {
    const shortcode = req.nextUrl.searchParams.get('shortcode')?.trim()

    if (!shortcode || !/^[A-Za-z0-9_-]{6,30}$/.test(shortcode)) {
        return NextResponse.json({ error: 'Missing or invalid shortcode' }, { status: 400 })
    }

    // ── Method 1: instagram-service (cookies, full quality) ──────────────────
    const servicePromise: Promise<string | null> = (async () => {
        const serviceUrl = process.env.INSTAGRAM_SERVICE_URL
        if (!serviceUrl) return null
        try {
            const base   = serviceUrl.replace(/\/$/, '')
            const secret = process.env.INSTAGRAM_SERVICE_SECRET ?? ''
            const headers: Record<string, string> = {}
            if (secret) headers['Authorization'] = `Bearer ${secret}`
            const res = await fetch(`${base}/video-url/${encodeURIComponent(shortcode)}`, {
                headers,
                signal: AbortSignal.timeout(6_000),
            })
            if (!res.ok) return null
            const data = await res.json() as Record<string, unknown>
            return (data.video_url as string) || null
        } catch { return null }
    })()

    // ── Method 2: OG meta / embed page (from Vercel, no fly.io) ─────────────
    const ogPromise = resolveViaOgMeta(shortcode)

    // Run both in parallel — return whichever succeeds first
    const video_url = await firstResult(servicePromise, ogPromise)

    if (video_url) {
        return NextResponse.json({ video_url, shortcode })
    }
    return NextResponse.json({ error: 'Could not resolve video URL' }, { status: 404 })
}
