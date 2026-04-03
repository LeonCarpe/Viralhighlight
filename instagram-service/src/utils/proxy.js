'use strict'

/**
 * Proxy global para todas las llamadas fetch() del servicio.
 *
 * Si la variable de entorno HTTPS_PROXY está configurada, todas las peticiones
 * HTTP de Node.js (incluidas las de Instagram) pasarán por ese proxy.
 *
 * Esto resuelve el problema de checkpoint_required de Instagram:
 * Instagram siempre verá la IP del proxy (que no cambia) en lugar de la IP
 * dinámica de Koyeb que cambia en cada reinicio.
 *
 * Formato de HTTPS_PROXY:
 *   http://usuario:contraseña@proxy.ejemplo.com:puerto
 *   http://proxy.ejemplo.com:puerto  (sin autenticación)
 *   socks5://usuario:contraseña@proxy.ejemplo.com:puerto
 */

function setupProxy() {
    const proxyUrl = process.env.HTTPS_PROXY || process.env.HTTP_PROXY

    if (!proxyUrl) {
        console.log('[proxy] Sin proxy configurado — usando IP directa de Koyeb')
        return
    }

    try {
        const { setGlobalDispatcher, ProxyAgent } = require('undici')

        const agent = new ProxyAgent({
            uri:                proxyUrl,
            keepAliveTimeout:   10_000,
            keepAliveMaxTimeout: 30_000,
        })

        setGlobalDispatcher(agent)

        // Ocultar credenciales en el log
        const safe = proxyUrl.replace(/:[^@:]*@/, ':****@')
        console.log(`[proxy] ✅ Proxy activo: ${safe}`)
        console.log('[proxy]    Todas las peticiones a Instagram irán por el proxy')
    } catch (err) {
        console.error('[proxy] ❌ Error configurando proxy:', err.message)
        console.error('[proxy]    Asegúrate de que undici está instalado: npm install')
    }
}

module.exports = { setupProxy }
