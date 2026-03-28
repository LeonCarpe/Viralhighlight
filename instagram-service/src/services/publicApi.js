'use strict'

/**
 * Instagram Public API scraper — sin cookies, sin cuenta, sin riesgo de ban.
 *
 * Usa los mismos endpoints que el navegador cuando visita un perfil público
 * sin estar logueado. No requiere autenticación.
 *
 * doc_id auto-actualización:
 *   - Se refresca automáticamente cada 3 días extrayéndolo del código fuente
 *     de Instagram (sin necesidad de intervención manual).
 *   - Si la extracción automática falla y el doc_id rotó, se puede
 *     sobreescribir con la env var INSTAGRAM_REELS_DOC_ID.
 */

const IG_APP_ID = '936619743392459'

const CHROME_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

// ── doc_id con auto-refresh ───────────────────────────────────────────────────

const DOC_ID_TTL = 3 * 24 * 3_600_000 // refresca cada 3 días

const _docId = {
    value:     process.env.INSTAGRAM_REELS_DOC_ID ?? '25981206651899035',
    fromEnv:   !!process.env.INSTAGRAM_REELS_DOC_ID,
    fetchedAt: 0,     // 0 = nunca refrescado, forzará primer refresh al arrancar
}

/**
 * Extrae el doc_id actual de los bundles JS de Instagram.
 * Busca un número de 15-20 dígitos cerca de "clips" o "Reels" en el JS.
 */
async function extractDocIdFromInstagram() {
    try {
        // Paso 1: obtener URLs de los bundles JS desde la página principal
        const pageRes = await fetch('https://www.instagram.com/', {
            headers: { 'User-Agent': CHROME_UA, 'Accept': 'text/html', 'Accept-Language': 'en-US' },
            signal: AbortSignal.timeout(10_000),
        })
        const html = await pageRes.text()

        // Primero intentamos extraer el doc_id directamente del HTML
        // (Instagram a veces lo incluye en los datos de hidratación del servidor)
        const directMatch =
            html.match(/"xdt_api__v1__clips[^"]{0,60}"[^<]{0,300}"(\d{15,20})"/) ??
            html.match(/PolarisProfile(?:Reels|Clips)[A-Za-z]*Query[^"]{0,200}"(\d{15,20})"/)
        if (directMatch?.[1]) {
            console.log(`[public-api] doc_id extraído del HTML: ${directMatch[1]}`)
            return directMatch[1]
        }

        // Paso 2: buscar en bundles JS (filtramos los que pueden tener queries)
        const bundleUrls = [
            ...html.matchAll(/["'](https:\/\/static\.cdninstagram\.com\/rsrc\.php\/[^"']+\.js(?:\?[^"']*)?)['"]/g),
        ]
            .map(m => m[1])
            .filter(u => !u.includes('logging') && !u.includes('analytics'))
            .slice(0, 10) // máximo 10 bundles

        for (const url of bundleUrls) {
            try {
                const jsRes = await fetch(url, {
                    headers: { 'User-Agent': CHROME_UA },
                    signal: AbortSignal.timeout(6_000),
                })
                const js = await jsRes.text()

                // Patrones comunes en el JS minificado de Instagram:
                // {name:"PolarisProfileReelsTabContentQuery",id:"25981206651899035"}
                // "PolarisClipsUserQuery",{id:"25981206651899035"}
                const m =
                    js.match(/Reels[A-Za-z]*(?:Tab|Content|User)?[A-Za-z]*Query[^{]{0,80}id['":\s]+["']?(\d{15,20})/) ??
                    js.match(/clips[A-Za-z]*Query[^{]{0,80}id['":\s]+["']?(\d{15,20})/i) ??
                    js.match(/felix_video[^{]{0,80}id['":\s]+["']?(\d{15,20})/)

                if (m?.[1]) {
                    console.log(`[public-api] doc_id extraído del bundle JS: ${m[1]}`)
                    return m[1]
                }
            } catch { /* bundle failed, try next */ }
        }
    } catch (e) {
        console.warn('[public-api] extractDocId error:', e.message)
    }
    return null
}

/**
 * Devuelve el doc_id actual, refrescándolo si está caducado o si se fuerza.
 * @param {boolean} force  forzar refresh aunque no haya caducado
 */
async function getDocId(force = false) {
    // env var siempre tiene prioridad (permite override manual)
    if (_docId.fromEnv) return _docId.value

    const expired = Date.now() - _docId.fetchedAt > DOC_ID_TTL
    if (force || expired) {
        const fresh = await extractDocIdFromInstagram()
        if (fresh) {
            if (fresh !== _docId.value) {
                console.log(`[public-api] doc_id actualizado automáticamente: ${_docId.value} → ${fresh}`)
            }
            _docId.value = fresh
        }
        _docId.fetchedAt = Date.now() // actualizar timestamp aunque falle la extracción
    }

    return _docId.value
}

// ── LSD token ─────────────────────────────────────────────────────────────────

let _lsd = { token: null, expiry: 0 }

async function getLsd() {
    if (_lsd.token && Date.now() < _lsd.expiry) return _lsd.token

    try {
        const res = await fetch('https://www.instagram.com/', {
            headers: { 'User-Agent': CHROME_UA, 'Accept-Language': 'en-US' },
            signal: AbortSignal.timeout(8_000),
        })
        const html = await res.text()
        const m = html.match(/"LSD"\s*,\s*\[\]\s*,\s*\{"token"\s*:\s*"([^"]+)"/)
               ?? html.match(/"lsd_token"\s*:\s*"([^"]+)"/)
               ?? html.match(/"token"\s*:\s*"([A-Za-z0-9_-]{10,30})"/)
        if (m?.[1]) {
            _lsd = { token: m[1], expiry: Date.now() + 3_600_000 }
            return m[1]
        }
    } catch (e) {
        console.warn('[public-api] getLsd error:', e.message)
    }
    return 'AVqbxe3J_YA'
}

// ── Headers ───────────────────────────────────────────────────────────────────

function publicHeaders(lsd = '') {
    return {
        'User-Agent':      CHROME_UA,
        'Accept':          '*/*',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
        'X-IG-App-ID':     IG_APP_ID,
        'X-ASBD-ID':       '129477',
        'X-FB-LSD':        lsd,
        'Sec-Fetch-Site':  'same-origin',
        'Sec-Fetch-Mode':  'cors',
        'Sec-Fetch-Dest':  'empty',
        'Referer':         'https://www.instagram.com/',
        'Origin':          'https://www.instagram.com',
    }
}

// ── Profile info ──────────────────────────────────────────────────────────────

/**
 * Intenta obtener el perfil via web_profile_info (www o i.instagram.com).
 * Algunos datacenters tienen bloqueado i.instagram.com pero no www.
 */
async function fetchProfileFromApi(username) {
    const lsd = await getLsd()
    const hosts = ['https://www.instagram.com', 'https://i.instagram.com']

    for (const host of hosts) {
        try {
            const res = await fetch(
                `${host}/api/v1/users/web_profile_info/?username=${encodeURIComponent(username)}`,
                {
                    headers: { ...publicHeaders(lsd), 'Content-Type': 'application/json' },
                    signal: AbortSignal.timeout(8_000),
                }
            )
            // 404 = account genuinely not found
            if (res.status === 404) throw Object.assign(new Error(`Usuario @${username} no encontrado`), { statusCode: 404 })
            // 403/401 from a datacenter IP usually means "IP blocked", not "private" —
            // fall through so getUserInfo can try HTML scraping instead
            if (res.status === 403 || res.status === 401) {
                console.warn(`[public-api] ${host} devolvió ${res.status} — posible bloqueo de IP, probando HTML`)
                continue
            }
            if (!res.ok) { console.warn(`[public-api] ${host} devolvió ${res.status}`); continue }

            const body = await res.json()
            const user = body?.data?.user
            if (!user) { console.warn(`[public-api] ${host} devolvió respuesta vacía`); continue }
            // Only throw "private" when the API explicitly says so (we have real data)
            if (user.is_private) throw Object.assign(new Error(`La cuenta @${username} es privada`), { statusCode: 403 })

            console.log(`[public-api] perfil obtenido via ${host}`)
            return user
        } catch (e) {
            if (e.statusCode) throw e  // 404 (not found) or confirmed private → propagate
            console.warn(`[public-api] ${host} error: ${e.message}`)
        }
    }
    return null  // triggers HTML fallback in getUserInfo
}

/**
 * Extrae el ID y datos básicos del perfil del HTML público de Instagram.
 * Fallback cuando los endpoints JSON bloquean IPs de datacenter.
 */
async function fetchProfileFromHtml(username) {
    const res = await fetch(`https://www.instagram.com/${encodeURIComponent(username)}/`, {
        headers: {
            'User-Agent':              CHROME_UA,
            'Accept':                  'text/html,application/xhtml+xml',
            'Accept-Language':         'en-US,en;q=0.9',
            'Sec-Fetch-Dest':          'document',
            'Sec-Fetch-Mode':          'navigate',
            'Sec-Fetch-Site':          'none',
            'Upgrade-Insecure-Requests': '1',
        },
        signal: AbortSignal.timeout(12_000),
    })

    if (!res.ok) throw new Error(`HTML HTTP ${res.status}`)
    const html = await res.text()

    // Instagram muestra login wall si bloquea la IP — detectarlo
    if (html.includes('login_required') || (html.includes('/accounts/login') && !html.includes('"user_id"'))) {
        throw new Error('Instagram requiere login desde esta IP')
    }

    const isPrivate = html.match(/"is_private"\s*:\s*(true)/)?.[1] === 'true'
    if (isPrivate) throw Object.assign(new Error(`La cuenta @${username} es privada`), { statusCode: 403 })

    const idMatch = html.match(/"user_id"\s*:\s*"(\d+)"/)
                 ?? html.match(/"id"\s*:\s*"(\d{7,20})"[^}]{0,60}"username"\s*:\s*"${username}"/)
    if (!idMatch) throw new Error(`No se pudo extraer user_id de @${username} del HTML`)

    const followers = html.match(/"edge_followed_by"\s*:\s*\{"count"\s*:\s*(\d+)/)
                   ?? html.match(/"follower_count"\s*:\s*(\d+)/)
    const fullName  = html.match(/"full_name"\s*:\s*"([^"]*)"/)
    const pic       = html.match(/"profile_pic_url(?:_hd)?"\s*:\s*"([^"]*)"/)

    console.log(`[public-api] perfil extraído del HTML de @${username}`)
    return {
        id:              idMatch[1],
        username,
        full_name:       fullName?.[1] ?? '',
        biography:       '',
        profile_pic_url: pic?.[1]?.replace(/\\u0026/g, '&') ?? '',
        is_private:      false,
        is_verified:     false,
        follower_count:  followers ? parseInt(followers[1]) : 0,
        following_count: 0,
        media_count:     0,
    }
}

async function getUserInfo(username) {
    // Intento 1: endpoints JSON (www + i.instagram.com)
    const apiUser = await fetchProfileFromApi(username)
    if (apiUser) return apiUser

    // Intento 2: scraping del HTML público
    return fetchProfileFromHtml(username)
}

// ── Reels via GraphQL ─────────────────────────────────────────────────────────

async function getReelsPage(userId, pageSize, cursor, docId) {
    const lsd       = await getLsd()
    const variables = JSON.stringify({
        data: {
            count:   pageSize,
            user_id: String(userId),
            ...(cursor ? { after: cursor } : {}),
        },
    })

    const body = new URLSearchParams({ doc_id: docId, variables, lsd })

    const res = await fetch('https://www.instagram.com/api/graphql', {
        method:  'POST',
        headers: { ...publicHeaders(lsd), 'Content-Type': 'application/x-www-form-urlencoded' },
        body:    body.toString(),
        signal:  AbortSignal.timeout(12_000),
    })

    if (!res.ok) throw new Error(`GraphQL HTTP ${res.status}`)

    const data = await res.json()

    if (data?.errors?.length || data?.data === null) {
        const msg = (data?.errors ?? []).map(e => e.message).join('; ') || 'data null'
        throw Object.assign(new Error(`GraphQL error: ${msg}`), { docIdInvalid: true })
    }

    const conn = data?.data?.xdt_api__v1__clips__user__connection
               ?? data?.data?.user?.edge_felix_video_timeline

    if (!conn) throw new Error('Formato de respuesta GraphQL inesperado')

    const edges    = conn.edges    ?? []
    const pageInfo = conn.page_info ?? {}

    return {
        reels:   edges.map(e => e.node?.media ?? e.node).filter(Boolean),
        hasNext: pageInfo.has_next_page ?? false,
        cursor:  pageInfo.end_cursor    ?? null,
    }
}

// ── Normalización ─────────────────────────────────────────────────────────────

function normalizeReel(media) {
    const caption   = media.caption?.text
                   ?? media.edge_media_to_caption?.edges?.[0]?.node?.text
                   ?? ''
    const shortcode = media.code ?? media.shortcode ?? ''

    return {
        id:        media.id ?? media.pk ?? '',
        shortcode,
        url:       shortcode ? `https://www.instagram.com/reel/${shortcode}/` : '',
        type:      'reel',
        caption,
        likes:     media.like_count    ?? media.edge_liked_by?.count         ?? 0,
        comments:  media.comment_count ?? media.edge_media_to_comment?.count ?? 0,
        views:     media.play_count    ?? media.ig_play_count ?? media.video_view_count ?? 0,
        thumbnail: media.image_versions2?.candidates?.[0]?.url ?? media.thumbnail_url ?? media.display_url ?? '',
        video_url: media.video_url
                ?? media.video_versions?.[0]?.url
                ?? '',
        timestamp: media.taken_at
            ? new Date(media.taken_at * 1000).toISOString()
            : media.taken_at_timestamp
            ? new Date(media.taken_at_timestamp * 1000).toISOString()
            : '',
        is_video:  true,
        duration:  media.video_duration ?? 0,
    }
}

// ── API pública completa ──────────────────────────────────────────────────────

async function fetchPublicProfile(username, limit) {
    const user = await getUserInfo(username)

    const profile = {
        id:          user.id,
        username:    user.username    ?? username,
        full_name:   user.full_name   ?? '',
        biography:   user.biography   ?? '',
        profile_pic: user.profile_pic_url_hd ?? user.profile_pic_url ?? '',
        is_verified: user.is_verified ?? false,
        is_private:  false,
        followers:   user.follower_count    ?? user.edge_followed_by?.count            ?? 0,
        following:   user.following_count   ?? user.edge_follow?.count                 ?? 0,
        post_count:  user.media_count       ?? user.edge_owner_to_timeline_media?.count ?? 0,
        profile_url: `https://www.instagram.com/${username}/`,
    }

    // doc_id con auto-refresh
    let docId = await getDocId()

    const allReels = []
    let cursor     = null
    let page       = 0

    while (allReels.length < limit) {
        const pageSize = Math.min(limit - allReels.length, 12)

        let result
        try {
            result = await getReelsPage(user.id, pageSize, cursor, docId)
        } catch (e) {
            if (e.docIdInvalid) {
                // doc_id rotó — intentar extraerlo automáticamente y reintentar una vez
                console.warn('[public-api] doc_id inválido, extrayendo nuevo...')
                const fresh = await extractDocIdFromInstagram()
                if (fresh && fresh !== docId) {
                    _docId.value     = fresh
                    _docId.fetchedAt = Date.now()
                    docId            = fresh
                    console.log(`[public-api] Reintentando con doc_id ${fresh}`)
                    result = await getReelsPage(user.id, pageSize, cursor, docId)
                } else {
                    throw e // no pudimos recuperar, propagamos el error
                }
            } else {
                throw e
            }
        }

        const normalized = result.reels.map(normalizeReel).filter(r => r.id)
        allReels.push(...normalized)
        page++
        console.log(`[public-api] @${username} pág ${page}: ${normalized.length} reels (total ${allReels.length}/${limit})`)

        if (!result.hasNext || !result.cursor || normalized.length === 0) break
        cursor = result.cursor
    }

    return { profile, posts: allReels.slice(0, limit) }
}

module.exports = { fetchPublicProfile }
