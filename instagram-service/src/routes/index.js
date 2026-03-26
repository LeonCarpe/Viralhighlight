'use strict'

const { Router } = require('express')
const { search }   = require('../controllers/searchController')
const { profile }  = require('../controllers/profileController')
const { analysis } = require('../controllers/analysisController')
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

// ── GET /profile/:username ────────────────────────────────────────────────────
router.get('/profile/:username', profile)

// ── GET /analysis/:username ───────────────────────────────────────────────────
router.get('/analysis/:username', analysis)

module.exports = router
