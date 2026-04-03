'use strict'

const { Router } = require('express')
const { search }        = require('../controllers/searchController')
const { profile }       = require('../controllers/profileController')
const { analysis }      = require('../controllers/analysisController')
const { extractAudio }  = require('../controllers/audioController')
const { videoUrl }      = require('../controllers/videoUrlController')
const { transcribe }    = require('../controllers/transcribeController')
const { describe }      = require('../controllers/framesController')
const { getStats: getRLStats } = require('../rateLimiter/rateLimiter')
const { getStats: getCacheStats } = require('../cache/cacheService')

const router = Router()

// ── GET /health ───────────────────────────────────────────────────────────────
router.get('/health', (req, res) => {
    const cookiesConfigured = !!(
        process.env.INSTAGRAM_SESSION_ID &&
        process.env.INSTAGRAM_CSRF_TOKEN
    )
    res.json({
        status: cookiesConfigured ? 'ok' : 'degraded',
        cookies_configured: cookiesConfigured,
        rate_limiter: getRLStats(),
        cache: getCacheStats(),
        uptime_seconds: Math.round(process.uptime()),
        node_version: process.version,
        timestamp: new Date().toISOString(),
    })
})

// ── GET /search?q= ────────────────────────────────────────────────────────────
router.get('/search', search)

// ── GET /debug-search?q= — raw Instagram response (no normalize) ──────────────
router.get('/debug-search', async (req, res) => {
    const { getSearchHeaders } = require('../utils/headers')
    const q = (req.query.q ?? 'messi').toString().trim()
    const results = {}
    const endpoints = [
        `https://www.instagram.com/web/search/topsearch/?query=${encodeURIComponent(q)}&context=blended&rank_token=&include_reel=true`,
        `https://i.instagram.com/api/v1/users/search/?q=${encodeURIComponent(q)}&count=10`,
    ]
    for (const url of endpoints) {
        try {
            const r = await fetch(url, { method: 'GET', headers: getSearchHeaders(), signal: AbortSignal.timeout(8000) })
            const text = await r.text()
            results[url] = { status: r.status, body: text.slice(0, 500) }
        } catch (e) {
            results[url] = { error: e.message }
        }
    }
    res.json(results)
})

// ── GET /profile/:username ────────────────────────────────────────────────────
router.get('/profile/:username', profile)

// ── GET /analysis/:username ───────────────────────────────────────────────────
router.get('/analysis/:username', analysis)

// ── GET /video-url/:shortcode ─────────────────────────────────────────────────
router.get('/video-url/:shortcode', videoUrl)

// ── POST /extract-audio ───────────────────────────────────────────────────────
router.post('/extract-audio', extractAudio)

// ── GET /transcribe/:shortcode ────────────────────────────────────────────────
router.get('/transcribe/:shortcode', transcribe)

// ── GET /describe/:shortcode — extract video frames for vision AI ─────────────
router.get('/describe/:shortcode', describe)

module.exports = router
