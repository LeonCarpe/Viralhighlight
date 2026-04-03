'use strict'

const { spawn }         = require('child_process')
const { shortcodeToId } = require('./videoUrlController')
const cache             = require('../cache/cacheService')

const ANDROID_UA = 'Instagram 275.0.0.27.98 Android (33/13; 420dpi; 1080x2400; samsung; SM-G991B; o1s; exynos2100; en_US; 458229258)'

// Timestamps (seconds) to sample — covers hook, setup, body, end of a typical reel
const FRAME_TIMESTAMPS = [0.5, 4, 10, 20]

// ── Instagram private API ─────────────────────────────────────────────────────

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
        'User-Agent':           ANDROID_UA,
        'Accept':               '*/*',
        'Accept-Language':      'en-US',
        'Accept-Encoding':      'gzip, deflate',
        'X-IG-App-ID':          IG_APP_ID ?? '936619743392459',
        'X-IG-Capabilities':    '36r/F/8=',
        'X-IG-Connection-Type': 'WIFI',
        'X-CSRFToken':          INSTAGRAM_CSRF_TOKEN ?? '',
        'Cookie':               parts.join('; '),
    }
}

async function resolveVideoUrl(shortcode) {
    const mediaId  = shortcodeToId(shortcode)
    const url      = `https://i.instagram.com/api/v1/media/${mediaId}/info/`
    const response = await fetch(url, {
        method:  'GET',
        headers: getMobileHeaders(),
        signal:  AbortSignal.timeout(8_000),
    })
    if (!response.ok) throw new Error(`Instagram returned ${response.status}`)
    const data   = await response.json()
    const media  = data.items?.[0]
    if (!media)  throw new Error('Media not found')
    const videoUrl = media.video_url ?? media.video_versions?.[0]?.url ?? ''
    if (!videoUrl) throw new Error('No video URL in media info response')
    return videoUrl
}

// ── ffmpeg frame extraction ───────────────────────────────────────────────────

/**
 * Extracts a single JPEG frame at `timeSeconds` from the video.
 * Uses input-seeking (-ss before -i) for fast keyframe seek.
 * Returns a Buffer with JPEG bytes, or an empty Buffer on failure.
 */
function extractFrameAtTime(videoUrl, timeSeconds) {
    return new Promise((resolve) => {
        const chunks = []
        const ffmpeg = spawn('ffmpeg', [
            '-ss',         String(timeSeconds),
            '-i',          videoUrl,
            '-frames:v',   '1',
            '-vf',         'scale=480:-1',
            '-f',          'image2',
            '-vcodec',     'mjpeg',
            '-loglevel',   'error',
            'pipe:1',
        ], { stdio: ['ignore', 'pipe', 'pipe'] })

        ffmpeg.stdout.on('data', c => chunks.push(c))
        ffmpeg.stderr.on('data', () => { /* suppress */ })
        ffmpeg.on('close', () => resolve(Buffer.concat(chunks)))
        ffmpeg.on('error', () => resolve(Buffer.alloc(0)))

        // Safety timeout: kill after 15s
        setTimeout(() => { try { ffmpeg.kill('SIGKILL') } catch {} }, 15_000)
    })
}

// ── Handler ───────────────────────────────────────────────────────────────────

/**
 * GET /describe/:shortcode
 *
 * Extracts 4 JPEG frames spread across the video and returns them as
 * base64 data URIs so the caller can send them to a vision model.
 *
 * Returns: { frames: string[], shortcode: string }
 * Cache: 6 h
 */
async function describe(req, res) {
    const shortcode = (req.params.shortcode ?? '').trim()

    if (!shortcode || !/^[A-Za-z0-9_-]{6,30}$/.test(shortcode)) {
        return res.status(400).json({ error: 'Invalid shortcode' })
    }

    if (!process.env.INSTAGRAM_SESSION_ID || !process.env.INSTAGRAM_CSRF_TOKEN) {
        return res.status(503).json({ error: 'Instagram cookies not configured' })
    }

    const cacheKey = `frames:${shortcode}`
    const cached   = cache.get(cacheKey)
    if (cached?.frames) return res.json({ ...cached, cached: true })

    try {
        console.log(`[describe] resolving video URL for ${shortcode}`)
        const videoUrl = await resolveVideoUrl(shortcode)

        console.log(`[describe] extracting ${FRAME_TIMESTAMPS.length} frames for ${shortcode}`)
        const buffers = await Promise.all(
            FRAME_TIMESTAMPS.map(t => extractFrameAtTime(videoUrl, t))
        )

        const frames = buffers
            .filter(b => b.length > 1000)   // skip empty / failed extractions
            .map(b => `data:image/jpeg;base64,${b.toString('base64')}`)

        if (frames.length === 0) {
            return res.status(502).json({ error: 'No frames could be extracted' })
        }

        console.log(`[describe] OK ${shortcode}: ${frames.length} frames`)
        const result = { frames, shortcode }
        cache.set(cacheKey, result, 6 * 60 * 60 * 1000)

        return res.json(result)
    } catch (err) {
        console.error('[describe]', err.message)
        return res.status(502).json({ error: err.message })
    }
}

module.exports = { describe }
