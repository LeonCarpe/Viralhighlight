'use strict'

/**
 * Instagram Public API scraper — sin cookies, sin cuenta, sin riesgo de ban.
 *
 * Usa los mismos endpoints que el navegador cuando visita un perfil público
 * sin estar logueado. No requiere autenticación.
 *
 * Endpoints:
 *   Perfil: GET  https://i.instagram.com/api/v1/users/web_profile_info/?username=X
 *   Reels:  POST https://www.instagram.com/api/graphql  (doc_id rota cada ~4 semanas)
 *
 * Si el doc_id cambia:
 *   1. Abre Instagram en Chrome → perfil → tab Reels → DevTools → Network
 *   2. Busca una request a /api/graphql con "clips" en las variables
 *   3. Copia el nuevo doc_id y ponlo en la env var INSTAGRAM_REELS_DOC_ID
 */

const IG_APP_ID = '936619743392459'

// doc_id de la query GraphQL de reels — actualizar via env cuando Instagram lo rote
const REELS_DOC_ID = process.env.INSTAGRAM_REELS_DOC_ID ?? '25981206651899035'

const CHROME_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

// Cache del token LSD (TTL 1h)
let _lsd = { token: null, expiry: 0 }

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

// ── LSD token ─────────────────────────────────────────────────────────────────

/**
 * Obtiene el token LSD necesario para las requests a Instagram.
 * Se extrae de la página principal de Instagram (sin login).
 * Tiene un TTL de 1 hora en memoria.
 */
async function getLsd() {
    if (_lsd.token && Date.now() < _lsd.expiry) return _lsd.token

    try {
        const res = await fetch('https://www.instagram.com/', {
            headers: { 'User-Agent': CHROME_UA, 'Accept-Language': 'en-US' },
            signal: AbortSignal.timeout(8_000),
        })
        const html = await res.text()
        // Formato en el HTML: "LSD",[],{"token":"ABCxyz123"},
        const m = html.match(/"LSD"\s*,\s*\[\]\s*,\s*\{"token"\s*:\s*"([^"]+)"/)
               ?? html.match(/"lsd_token"\s*:\s*"([^"]+)"/)
               ?? html.match(/"token"\s*:\s*"([A-Za-z0-9_-]{10,30})"/)
        if (m?.[1]) {
            _lsd = { token: m[1], expiry: Date.now() + 3_600_000 }
            console.log('[public-api] LSD token renovado')
            return m[1]
        }
    } catch (e) {
        console.warn('[public-api] Error obteniendo LSD token:', e.message)
    }
    // Fallback estático — funciona cuando no podemos extraerlo dinámicamente
    return 'AVqbxe3J_YA'
}

// ── Profile info ──────────────────────────────────────────────────────────────

/**
 * Obtiene datos del perfil de un usuario público.
 * No requiere cookies ni autenticación.
 */
async function getUserInfo(username) {
    const lsd = await getLsd()
    const res = await fetch(
        `https://i.instagram.com/api/v1/users/web_profile_info/?username=${encodeURIComponent(username)}`,
        {
            headers: { ...publicHeaders(lsd), 'Content-Type': 'application/json' },
            signal: AbortSignal.timeout(10_000),
        }
    )

    if (res.status === 404) {
        throw Object.assign(new Error(`Usuario @${username} no encontrado`), { statusCode: 404 })
    }
    if (res.status === 401 || res.status === 403) {
        // Puede indicar que el endpoint requiere login ahora mismo
        throw new Error(`web_profile_info HTTP ${res.status} — endpoint puede requerir auth`)
    }
    if (!res.ok) throw new Error(`web_profile_info HTTP ${res.status}`)

    const body = await res.json()
    const user = body?.data?.user
    if (!user) throw new Error('Respuesta vacía de web_profile_info')
    if (user.is_private) {
        throw Object.assign(new Error(`La cuenta @${username} es privada`), { statusCode: 403 })
    }
    return user
}

// ── Reels via GraphQL ─────────────────────────────────────────────────────────

/**
 * Obtiene una página de reels de un usuario via GraphQL público.
 * @param {string} userId
 * @param {number} pageSize  máx 12 por página
 * @param {string|null} cursor  cursor de paginación
 */
async function getReelsPage(userId, pageSize, cursor) {
    const lsd = await getLsd()
    const variables = JSON.stringify({
        data: {
            count:   pageSize,
            user_id: String(userId),
            ...(cursor ? { after: cursor } : {}),
        },
    })

    const body = new URLSearchParams({ doc_id: REELS_DOC_ID, variables, lsd })

    const res = await fetch('https://www.instagram.com/api/graphql', {
        method:  'POST',
        headers: { ...publicHeaders(lsd), 'Content-Type': 'application/x-www-form-urlencoded' },
        body:    body.toString(),
        signal:  AbortSignal.timeout(12_000),
    })

    if (!res.ok) throw new Error(`GraphQL HTTP ${res.status}`)

    const data = await res.json()

    // Instagram puede devolver errores cuando el doc_id ha rotado
    if (data?.errors?.length || data?.data === null) {
        const msg = (data?.errors ?? []).map(e => e.message).join('; ') || 'data null'
        throw Object.assign(
            new Error(`GraphQL error: ${msg} — actualiza INSTAGRAM_REELS_DOC_ID`),
            { docIdInvalid: true }
        )
    }

    // Dos formatos de respuesta conocidos
    const conn = data?.data?.xdt_api__v1__clips__user__connection
               ?? data?.data?.user?.edge_felix_video_timeline

    if (!conn) throw new Error('Formato de respuesta GraphQL inesperado')

    const edges    = conn.edges    ?? []
    const pageInfo = conn.page_info ?? {}
    const reels    = edges.map(e => e.node?.media ?? e.node).filter(Boolean)

    return {
        reels,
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
        likes:     media.like_count    ?? media.edge_liked_by?.count          ?? 0,
        comments:  media.comment_count ?? media.edge_media_to_comment?.count  ?? 0,
        views:     media.play_count    ?? media.ig_play_count ?? media.video_view_count ?? 0,
        thumbnail: media.image_versions2?.candidates?.[0]?.url
                ?? media.thumbnail_url
                ?? media.display_url
                ?? '',
        video_url: media.video_url ?? '',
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

/**
 * Obtiene perfil + hasta `limit` reels de una cuenta pública.
 * Sin cookies. Sin cuenta. Sin riesgo de ban.
 *
 * @throws {Error} con statusCode 404 si la cuenta no existe
 * @throws {Error} con statusCode 403 si la cuenta es privada
 * @throws {Error} con docIdInvalid:true si el doc_id ha rotado
 */
async function fetchPublicProfile(username, limit) {
    // Paso 1: perfil
    const user = await getUserInfo(username)

    const profile = {
        id:          user.id,
        username:    user.username    ?? username,
        full_name:   user.full_name   ?? '',
        biography:   user.biography   ?? '',
        profile_pic: user.profile_pic_url_hd ?? user.profile_pic_url ?? '',
        is_verified: user.is_verified ?? false,
        is_private:  false,
        followers:   user.follower_count       ?? user.edge_followed_by?.count           ?? 0,
        following:   user.following_count      ?? user.edge_follow?.count                ?? 0,
        post_count:  user.media_count          ?? user.edge_owner_to_timeline_media?.count ?? 0,
        profile_url: `https://www.instagram.com/${username}/`,
    }

    // Paso 2: reels paginados
    const allReels = []
    let cursor     = null
    let page       = 0

    while (allReels.length < limit) {
        const pageSize = Math.min(limit - allReels.length, 12)
        const { reels, hasNext, cursor: next } = await getReelsPage(user.id, pageSize, cursor)

        const normalized = reels.map(normalizeReel).filter(r => r.id)
        allReels.push(...normalized)
        page++
        console.log(`[public-api] @${username} pág ${page}: ${normalized.length} reels (total ${allReels.length}/${limit})`)

        if (!hasNext || !next || normalized.length === 0) break
        cursor = next
    }

    return { profile, posts: allReels.slice(0, limit) }
}

module.exports = { fetchPublicProfile }
