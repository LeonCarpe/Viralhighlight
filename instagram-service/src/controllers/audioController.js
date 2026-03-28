'use strict'

const { spawn } = require('child_process')

const MAX_DURATION_SECONDS = 300  // cap at 5 minutes of audio
const MAX_OUTPUT_BYTES     = 6 * 1024 * 1024  // 6 MB safety limit

/**
 * POST /extract-audio
 *
 * Body: { videoUrl: string }
 *
 * Downloads a CDN video URL and extracts audio-only using ffmpeg,
 * returning an MP3 stream. Much smaller than the full video (3-5 MB vs 20-120 MB).
 *
 * Used by Next.js transcription pipeline before sending to Groq Whisper.
 */
async function extractAudio(req, res) {
    const { videoUrl } = req.body ?? {}

    if (!videoUrl || typeof videoUrl !== 'string') {
        return res.status(400).json({ error: 'Missing videoUrl' })
    }

    // Basic allowlist — only CDN URLs, not arbitrary hosts
    const isCdn = (
        videoUrl.includes('cdninstagram.com') ||
        videoUrl.includes('fbcdn.net') ||
        videoUrl.includes('tiktokcdn.com') ||
        videoUrl.includes('tiktok-cdn') ||
        (videoUrl.startsWith('https://') && videoUrl.includes('.mp4'))
    )
    if (!isCdn) {
        return res.status(400).json({ error: 'URL must be a CDN video URL' })
    }

    res.setHeader('Content-Type', 'audio/mpeg')
    res.setHeader('Content-Disposition', 'attachment; filename="audio.mp3"')

    // ffmpeg: read from URL, extract audio only, encode to MP3, write to stdout
    const ffmpeg = spawn('ffmpeg', [
        '-user_agent', 'Mozilla/5.0',
        '-i',          videoUrl,
        '-vn',                          // no video
        '-acodec',     'libmp3lame',
        '-q:a',        '4',             // VBR quality ~128kbps
        '-t',          String(MAX_DURATION_SECONDS),
        '-f',          'mp3',
        'pipe:1',                       // output to stdout
    ], { stdio: ['ignore', 'pipe', 'pipe'] })

    let outputBytes = 0
    let aborted = false

    ffmpeg.stdout.on('data', (chunk) => {
        outputBytes += chunk.length
        if (outputBytes > MAX_OUTPUT_BYTES && !aborted) {
            aborted = true
            ffmpeg.kill('SIGKILL')
            if (!res.writableEnded) res.end()
            return
        }
        if (!res.writableEnded) res.write(chunk)
    })

    ffmpeg.stderr.on('data', () => { /* suppress ffmpeg progress logs */ })

    ffmpeg.on('close', (code) => {
        if (!res.writableEnded) res.end()
        if (code !== 0 && !aborted) {
            console.warn(`[extract-audio] ffmpeg exited with code ${code}`)
        }
    })

    ffmpeg.on('error', (err) => {
        console.error('[extract-audio] ffmpeg spawn error:', err.message)
        if (!res.headersSent) {
            res.status(500).json({ error: 'ffmpeg not available' })
        } else if (!res.writableEnded) {
            res.end()
        }
    })

    // If client disconnects, kill ffmpeg
    req.on('close', () => {
        if (!aborted) {
            aborted = true
            ffmpeg.kill('SIGKILL')
        }
    })
}

module.exports = { extractAudio }
