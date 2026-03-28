'use strict'

/**
 * Construye los headers HTTP necesarios para requests a Instagram.
 *
 * Todos los valores sensibles vienen de variables de entorno.
 * Nunca se exponen al cliente.
 */

function buildCookieString() {
    const sessionid  = process.env.INSTAGRAM_SESSION_ID
    const csrftoken  = process.env.INSTAGRAM_CSRF_TOKEN

    // Si no hay cookies configuradas, devolvemos string vacío.
    // El servicio funciona en modo API pública (publicApi.js) sin cookies.
    if (!sessionid || !csrftoken) return ''

    const parts = [`sessionid=${sessionid}`, `csrftoken=${csrftoken}`]
    const { INSTAGRAM_DS_USER_ID, INSTAGRAM_MID, INSTAGRAM_IG_DID } = process.env
    if (INSTAGRAM_DS_USER_ID) parts.push(`ds_user_id=${INSTAGRAM_DS_USER_ID}`)
    if (INSTAGRAM_MID)        parts.push(`mid=${INSTAGRAM_MID}`)
    if (INSTAGRAM_IG_DID)     parts.push(`ig_did=${INSTAGRAM_IG_DID}`)

    return parts.join('; ')
}

/**
 * Headers base para la API web de Instagram (i.instagram.com y www.instagram.com)
 * @returns {Record<string, string>}
 */
function getBaseHeaders() {
    return {
        'User-Agent':         process.env.USER_AGENT ?? 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept':             '*/*',
        'Accept-Language':    'en-US,en;q=0.9,es;q=0.8',
        'Accept-Encoding':    'gzip, deflate, br',
        'Connection':         'keep-alive',
        'Sec-Ch-Ua':          '"Chromium";v="124", "Google Chrome";v="124", "Not-A.Brand";v="99"',
        'Sec-Ch-Ua-Mobile':   '?0',
        'Sec-Ch-Ua-Platform': '"macOS"',
        'Sec-Fetch-Dest':     'empty',
        'Sec-Fetch-Mode':     'cors',
        'Sec-Fetch-Site':     'same-origin',
        'X-IG-App-ID':        process.env.IG_APP_ID ?? '936619743392459',
        'X-ASBD-ID':          '129477',
        'Origin':             'https://www.instagram.com',
        'Referer':            'https://www.instagram.com/',
        'Cookie':             buildCookieString(),
        'X-CSRFToken':        process.env.INSTAGRAM_CSRF_TOKEN ?? '',
    }
}

/**
 * Headers para el endpoint de búsqueda
 */
function getSearchHeaders() {
    return {
        ...getBaseHeaders(),
        'Referer': 'https://www.instagram.com/',
    }
}

/**
 * Headers para el endpoint de perfil (i.instagram.com)
 */
function getProfileHeaders(username) {
    return {
        ...getBaseHeaders(),
        'Referer': `https://www.instagram.com/${username}/`,
    }
}

/**
 * Headers para scraping de la página HTML del perfil
 */
function getHtmlHeaders(username) {
    return {
        'User-Agent':         process.env.USER_AGENT ?? 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept':             'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language':    'en-US,en;q=0.9',
        'Accept-Encoding':    'gzip, deflate, br',
        'Sec-Ch-Ua':          '"Chromium";v="124", "Google Chrome";v="124", "Not-A.Brand";v="99"',
        'Sec-Ch-Ua-Mobile':   '?0',
        'Sec-Ch-Ua-Platform': '"macOS"',
        'Sec-Fetch-Dest':     'document',
        'Sec-Fetch-Mode':     'navigate',
        'Sec-Fetch-Site':     'none',
        'Upgrade-Insecure-Requests': '1',
        'Referer':            'https://www.google.com/',
        'Cookie':             buildCookieString(),
    }
}

module.exports = { getBaseHeaders, getSearchHeaders, getProfileHeaders, getHtmlHeaders }
