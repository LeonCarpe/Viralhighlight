'use strict'

/**
 * GET /video-url/:shortcode
 *
 * Convierte un shortcode de Instagram (del path /reel/ABC123/) en una URL
 * directa del CDN de Instagram (scontent.cdninstagram.com).
 *
 * Algoritmo:
 *   1. shortcode → media_id (base64-instagram)
 *   2. GET https://i.instagram.com/api/v1/media/{id}/info/ con cookies
 *   3. Extraer video_url de items[0]
 *
 * CDN URLs de Instagram NO están ligadas a la IP — solo expiran (oe=timestamp).
 * Caché: 30 min en memoria.
 */

const cache = require('../cache/cacheService')

const ANDROID_UA = 'Instagram 275.0.0.27.98 Android (33/13; 420dpi; 1080x2400; samsung; SM-G991B; o1s; exynos2100; en_US; 458229258)'

// ── Shortcode → media ID ──────────────────────────────────────────────────────

const IG_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'

/** Convierte el shortcode de Instagram al ID numérico del media. */
function shortcodeToId(shortcode) {
    let id = BigInt(0)
    for (const c of shortcode) {
        const n = IG_ALPHABET.indexOf(c)
        if (n >= 0) id = id * BigInt(64) + BigInt(n)
    }
    return id.toString()
}

// ── Mobile headers ────────────────────────────────────────────────────────────

function getMobileHeaders() {
    const { INSTAGRAM_SESSION_ID, INSTAGRAM_CSRF_TOKEN, INSTAGRAM_DS_USER_ID,
            INSTAGRAM_MID, INSTAGRAM_IG_DID, IG_APP_ID } = process.env
    const parts = []
    if (INSTAGRAM_SESSION_ID) parts.push(`sessionid=${INSTAGRAM_SESSION_ID}`)
    if (INSTAGRAM_CSRF_TOKEN)  parts.push(`csrftoken=${INSTAGRAM_CSRF_TOKEN}`)
    if (INSTAGRAM_DS_USER_ID)  parts.push(`ds_user_id=${INSTAGRAM_DS_USER_ID}`)
    if (INSTAGRAM_MID)         parts.push(`mid=${INSTAGRAM_MID}`)
    if (INSTAGRAM_IG_DID)      parts.push(`ig_did=${INSTAGRAM_IG_DID}`)
    return {
        'User-Agent':        ANDROID_UA,
        'Accept':            '*/*',
        'Accept-Language':   'en-US',
        'Accept-Encoding':   'gzip, deflate',
        'X-IG-App-ID':       IG_APP_ID ?? '936619743392459',
        'X-IG-Capabilities': '36r/F/8=',
        'X-IG-Connection-Type': 'WIFI',
        'X-CSRFToken':       INSTAGRAM_CSRF_TOKEN ?? '',
        'Cookie':            parts.join('; '),
        'Sec-Fetch-Site':    'same-origin',
        'Sec-Fetch-Mode':    'cors',
        'Sec-Fetch-Dest':    'empty',
    }
}

// ── Handler ───────────────────────────────────────────────────────────────────

async function videoUrl(req, res) {
    const shortcode = (req.params.shortcode ?? '').trim()

    if (!shortcode || !/^[A-Za-z0-9_-]{6,30}$/.test(shortcode)) {
        return res.status(400).json({ error: 'Invalid shortcode' })
    }

    // In-memory cache (30 min — CDN URLs are valid for 24h+)
    const cacheKey = `video_url:${shortcode}`
    const cached = cache.get(cacheKey)
    if (cached?.video_url) {
        return res.json(cached)
    }

    if (!process.env.INSTAGRAM_SESSION_ID || !process.env.INSTAGRAM_CSRF_TOKEN) {
        return res.status(503).json({ error: 'Instagram cookies not configured — add INSTAGRAM_SESSION_ID and INSTAGRAM_CSRF_TOKEN' })
    }

    try {
        const mediaId = shortcodeToId(shortcode)
        const url = `https://i.instagram.com/api/v1/media/${mediaId}/info/`

        const response = await fetch(url, {
            method:  'GET',
            headers: getMobileHeaders(),
            signal:  AbortSignal.timeout(8_000),
        })

        if (!response.ok) {
            return res.status(response.status).json({ error: `Instagram returned ${response.status}` })
        }

        const data   = await response.json()
        const media  = data.items?.[0]
        if (!media) return res.status(404).json({ error: 'Media not found' })

        const video_url = media.video_url ?? media.video_versions?.[0]?.url ?? ''
        if (!video_url) return res.status(404).json({ error: 'No video URL in response' })

        const result = { video_url, shortcode, media_id: mediaId }
        cache.set(cacheKey, result, 30 * 60 * 1000)

        return res.json(result)
    } catch (err) {
        console.error('[videoUrl]', err.message)
        return res.status(502).json({ error: err.message })
    }
}

module.exports = { videoUrl, shortcodeToId }
