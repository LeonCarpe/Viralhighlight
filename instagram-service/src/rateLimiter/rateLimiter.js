'use strict'

/**
 * Rate limiter global para requests a Instagram.
 *
 * Implementa una cola FIFO con un intervalo mínimo configurable entre
 * requests. Garantiza que nunca se lancen dos requests a Instagram
 * simultáneamente desde esta instancia del servicio.
 *
 * Uso:
 *   const { enqueue } = require('./rateLimiter')
 *   const data = await enqueue(() => fetch(...))
 */

const INTERVAL_MS = parseInt(process.env.REQUEST_INTERVAL_MS ?? '1200', 10)

let lastRequestTime = 0
let queue = []
let processing = false

/**
 * Espera el tiempo necesario para respetar el intervalo y luego ejecuta fn.
 */
async function processNext() {
    if (processing || queue.length === 0) return
    processing = true

    const { fn, resolve, reject } = queue.shift()

    const now = Date.now()
    const elapsed = now - lastRequestTime
    const wait = Math.max(0, INTERVAL_MS - elapsed)

    if (wait > 0) {
        await sleep(wait)
    }

    lastRequestTime = Date.now()

    try {
        const result = await fn()
        resolve(result)
    } catch (err) {
        reject(err)
    } finally {
        processing = false
        setImmediate(processNext)  // procesar el siguiente sin bloquear el event loop
    }
}

/**
 * Encola una función async y la ejecuta cuando le toque.
 * @param {() => Promise<any>} fn
 * @returns {Promise<any>}
 */
function enqueue(fn) {
    return new Promise((resolve, reject) => {
        queue.push({ fn, resolve, reject })
        processNext()
    })
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms))
}

/** Devuelve el estado actual de la cola (útil para /health) */
function getStats() {
    return {
        queueLength: queue.length,
        intervalMs: INTERVAL_MS,
        lastRequestTime,
    }
}

module.exports = { enqueue, getStats }
