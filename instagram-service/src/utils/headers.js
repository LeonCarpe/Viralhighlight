'use strict'

/**
 * Construye los headers HTTP necesarios para requests a Instagram.
 *
 * Todos los valores sensibles vienen de variables de entorno.
 * Nunca se exponen al cliente.
 */

function buildCookieString() {
    const parts = []

    const sessionid = process.env.INSTAGRAM_SESSION_ID
    const csrftoken = process.env.INSTAGRAM_CSRF_TOKEN
    const ds_user_id = process.env.INSTAGRAM_DS_USER_ID
    const mid = process.env.INSTAGRAM_MID
    const ig_did = process.env.INSTAGRAM_IG_DID

    if (!sessionid) throw new Error('INSTAGRAM_SESSION_ID no configurado en .env')
    if (!csrftoken) throw new Error('INSTAGRAM_CSRF_TOKEN no configurado en .env')

    parts.push(`sessionid=${sessionid}`)
    parts.push(`csrftoken=${csrftoken}`)
    if (ds_user_id) parts.push(`ds_user_id=${ds_user_id}`)
    if (mid)        parts.push(`mid=${mid}`)
    if (ig_did)     parts.push(`ig_did=${ig_did}`)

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
