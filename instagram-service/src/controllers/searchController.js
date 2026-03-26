'use strict'

const { searchUsersDirect } = require('../services/instagramService')
const cache = require('../cache/cacheService')

/**
 * GET /search?q=
 *
 * Busca usuarios de Instagram.
 * Caché: 24h
 */
async function search(req, res) {
    const q = (req.query.q ?? '').toString().trim()

    if (!q || q.length < 2) {
        return res.status(400).json({ error: 'El parámetro q debe tener al menos 2 caracteres' })
    }
    if (q.length > 50) {
        return res.status(400).json({ error: 'El parámetro q es demasiado largo (máx 50 chars)' })
    }

    const cacheKey = `search:${q.toLowerCase()}`
    const cached = cache.get(cacheKey)
    if (cached) {
        return res.json({ users: cached, cached: true })
    }

    try {
        const users = await searchUsersDirect(q)
        cache.set(cacheKey, users, cache.TTL.SEARCH)
        return res.json({ users, cached: false })
    } catch (err) {
        console.error('[searchController]', err.message)
        return res.status(502).json({ error: err.message })
    }
}

module.exports = { search }
