'use strict'

const { fetchProfile } = require('../services/instagramService')
const { analyzeAccount } = require('../services/analysisService')
const cache = require('../cache/cacheService')

/**
 * GET /analysis/:username
 *
 * Pipeline completo:
 *   1. Obtiene perfil + posts (o usa caché)
 *   2. Calcula viral scores
 *   3. Analiza captions
 *   4. Devuelve resultado listo para IA
 *
 * Caché: 6h
 */
async function analysis(req, res) {
    const username = (req.params.username ?? '').toString().toLowerCase().trim().replace(/^@/, '')

    if (!username || !/^[\w._]{1,30}$/.test(username)) {
        return res.status(400).json({ error: 'Username inválido' })
    }

    const limitParam = parseInt(req.query.limit ?? '0', 10)
    const limit      = limitParam > 0 ? limitParam : null   // null = usar POSTS_LIMIT del env

    const cacheKey = `analysis:${username}:${limit ?? 'default'}`
    const cached = cache.get(cacheKey)
    if (cached) {
        return res.json({ ...cached, cached: true })
    }

    try {
        const { profile, posts } = await fetchProfile(username, limit)

        if (!posts.length) {
            return res.status(404).json({
                error: `No se encontraron posts para @${username}. La cuenta puede ser privada o nueva.`,
            })
        }

        const result = analyzeAccount(profile, posts)
        const response = { ...result, cached: false }

        cache.set(cacheKey, response, cache.TTL.ANALYSIS)
        return res.json(response)
    } catch (err) {
        console.error('[analysisController]', err.message)
        const status = err.message.includes('privada') || err.message.includes('no encontrado') ? 404 : 502
        return res.status(status).json({ error: err.message })
    }
}

module.exports = { analysis }
