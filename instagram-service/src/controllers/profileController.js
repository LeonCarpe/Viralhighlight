'use strict'

const { fetchProfile } = require('../services/instagramService')
const cache = require('../cache/cacheService')

/**
 * GET /profile/:username
 *
 * Devuelve perfil + últimos posts de un usuario de Instagram.
 * Caché: 6h
 */
async function profile(req, res) {
    const username = (req.params.username ?? '').toString().toLowerCase().trim().replace(/^@/, '')

    if (!username || !/^[\w._]{1,30}$/.test(username)) {
        return res.status(400).json({ error: 'Username inválido' })
    }

    const cacheKey = `profile:${username}`
    const cached = cache.get(cacheKey)
    if (cached) {
        return res.json({ ...cached, cached: true })
    }

    try {
        const { profile, posts } = await fetchProfile(username)
        const result = { profile, posts, cached: false }
        cache.set(cacheKey, result, cache.TTL.PROFILE)
        return res.json(result)
    } catch (err) {
        console.error('[profileController]', err.message)
        const status = err.message.includes('privada') || err.message.includes('no encontrado') ? 404 : 502
        return res.status(status).json({ error: err.message })
    }
}

module.exports = { profile }
