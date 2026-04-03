'use strict'

const { spawn }        = require('child_process')
const { shortcodeToId } = require('./videoUrlController')
const cache            = require('../cache/cacheService')

const ANDROID_UA       = 'Instagram 275.0.0.27.98 Android (33/13; 420dpi; 1080x2400; samsung; SM-G991B; o1s; exynos2100; en_US; 458229258)'
const MAX_AUDIO_BYTES  = 6 * 1024 * 1024   // 6 MB cap
const MAX_DURATION_S   = 300               // 5 min audio max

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
    const data     = await response.json()
    const media    = data.items?.[0]
    if (!media)    throw new Error('Media not found')
    const videoUrl = media.video_url ?? media.video_versions?.[0]?.url ?? ''
    if (!videoUrl) throw new Error('No video URL in media info response')
    return videoUrl
}

// ── ffmpeg audio extraction ───────────────────────────────────────────────────

function extractAudioToBuffer(videoUrl) {
    return new Promise((resolve, reject) => {
        const chunks   = []
        let totalBytes = 0
        let aborted    = false

        const ffmpeg = spawn('ffmpeg', [
            '-user_agent', 'Mozilla/5.0',
            '-i',          videoUrl,
            '-vn',
            '-acodec',     'libmp3lame',
            '-q:a',        '4',
            '-t',          String(MAX_DURATION_S),
            '-f',          'mp3',
            'pipe:1',
        ], { stdio: ['ignore', 'pipe', 'pipe'] })

        ffmpeg.stdout.on('data', (chunk) => {
            totalBytes += chunk.length
            if (totalBytes > MAX_AUDIO_BYTES && !aborted) {
                aborted = true
                ffmpeg.kill('SIGKILL')
                resolve(Buffer.concat(chunks))
                return
            }
            chunks.push(chunk)
        })

        ffmpeg.stderr.on('data', () => { /* suppress ffmpeg logs */ })

        ffmpeg.on('close', (code) => {
            if (!aborted) {
                if (code !== 0 && chunks.length === 0) {
                    reject(new Error(`ffmpeg exited with code ${code}`))
                } else {
                    resolve(Buffer.concat(chunks))
                }
            }
        })

        ffmpeg.on('error', reject)
    })
}

// ── Groq Whisper ──────────────────────────────────────────────────────────────

async function sendToWhisper(audioBuffer, locale) {
    const groqKey = process.env.GROQ_API_KEY
    if (!groqKey) throw new Error('GROQ_API_KEY not set in instagram-service')

    const formData = new FormData()
    formData.append('file', new Blob([audioBuffer], { type: 'audio/mpeg' }), 'audio.mp3')
    formData.append('model', 'whisper-large-v3-turbo')
    formData.append('response_format', 'text')
    if (locale === 'es') formData.append('language', 'es')

    const res = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
        method:  'POST',
        headers: { 'Authorization': `Bearer ${groqKey}` },
        body:    formData,
        signal:  AbortSignal.timeout(30_000),
    })

    if (!res.ok) {
        const text = await res.text()
        throw new Error(`Whisper error ${res.status}: ${text.slice(0, 200)}`)
    }

    return (await res.text()).trim()
}

// ── Handler ───────────────────────────────────────────────────────────────────

/**
 * GET /transcribe/:shortcode?locale=es
 *
 * Pipeline:
 *   1. shortcode → CDN video URL (Instagram private API + cookies)
 *   2. CDN URL → MP3 audio bytes (ffmpeg)
 *   3. MP3 bytes → transcript text (Groq Whisper)
 *
 * Returns: { transcript: string, shortcode: string }
 * Cache: 24 h (transcripts don't change)
 */
async function transcribe(req, res) {
    const shortcode = (req.params.shortcode ?? '').trim()
    const locale    = (req.query.locale   ?? '').toString().toLowerCase().trim()

    if (!shortcode || !/^[A-Za-z0-9_-]{6,30}$/.test(shortcode)) {
        return res.status(400).json({ error: 'Invalid shortcode' })
    }

    if (!process.env.GROQ_API_KEY) {
        return res.status(503).json({ error: 'GROQ_API_KEY not configured in instagram-service' })
    }

    if (!process.env.INSTAGRAM_SESSION_ID || !process.env.INSTAGRAM_CSRF_TOKEN) {
        return res.status(503).json({ error: 'Instagram cookies not configured' })
    }

    const cacheKey = `transcript:${shortcode}`
    const cached   = cache.get(cacheKey)
    if (cached?.transcript) return res.json({ ...cached, cached: true })

    try {
        console.log(`[transcribe] resolving video URL for ${shortcode}`)
        const videoUrl = await resolveVideoUrl(shortcode)

        console.log(`[transcribe] extracting audio for ${shortcode}`)
        const audioBuffer = await extractAudioToBuffer(videoUrl)

        if (!audioBuffer || audioBuffer.length < 1024) {
            return res.status(502).json({ error: 'Audio extraction returned empty buffer' })
        }

        console.log(`[transcribe] whisper: ${(audioBuffer.length / 1024).toFixed(0)} KB for ${shortcode}`)
        const transcript = await sendToWhisper(audioBuffer, locale)

        if (!transcript) {
            return res.status(502).json({ error: 'Whisper returned empty transcript' })
        }

        const result = { transcript, shortcode }
        cache.set(cacheKey, result, 24 * 60 * 60 * 1000)

        console.log(`[transcribe] OK ${shortcode}: "${transcript.slice(0, 80)}"`)
        return res.json(result)
    } catch (err) {
        console.error('[transcribe]', err.message)
        return res.status(502).json({ error: err.message })
    }
}

module.exports = { transcribe }
