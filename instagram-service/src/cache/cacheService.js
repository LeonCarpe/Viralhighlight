'use strict'

/**
 * Caché en memoria con TTL por entrada.
 *
 * TTLs por defecto:
 *   - búsquedas:  24h
 *   - perfiles:    6h
 *   - análisis:    6h
 *
 * Se borra automáticamente al expirar (lazy deletion).
 */

const TTL = {
    SEARCH:   24 * 60 * 60 * 1000,  // 24 horas
    PROFILE:   6 * 60 * 60 * 1000,  //  6 horas
    ANALYSIS:  6 * 60 * 60 * 1000,  //  6 horas
}

/** @type {Map<string, { value: any, expiresAt: number }>} */
const store = new Map()

/**
 * Guarda un valor en caché.
 * @param {string} key
 * @param {any} value
 * @param {number} ttlMs — milisegundos hasta expiración
 */
function set(key, value, ttlMs) {
    store.set(key, {
        value,
        expiresAt: Date.now() + ttlMs,
    })
}

/**
 * Obtiene un valor de caché. Devuelve undefined si no existe o expiró.
 * @param {string} key
 * @returns {any | undefined}
 */
function get(key) {
    const entry = store.get(key)
    if (!entry) return undefined
    if (Date.now() > entry.expiresAt) {
        store.delete(key)
        return undefined
    }
    return entry.value
}

/**
 * Elimina una entrada de caché.
 * @param {string} key
 */
function del(key) {
    store.delete(key)
}

/**
 * Limpia todas las entradas expiradas (llama periódicamente si quieres).
 */
function cleanup() {
    const now = Date.now()
    for (const [key, entry] of store) {
        if (now > entry.expiresAt) store.delete(key)
    }
}

/** Devuelve estadísticas de la caché */
function getStats() {
    const now = Date.now()
    let active = 0
    let expired = 0
    for (const entry of store.values()) {
        if (now > entry.expiresAt) expired++
        else active++
    }
    return { total: store.size, active, expired }
}

// Limpieza automática cada hora
setInterval(cleanup, 60 * 60 * 1000)

module.exports = { set, get, del, getStats, TTL }
