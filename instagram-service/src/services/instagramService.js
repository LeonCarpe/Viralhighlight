'use strict'

/**
 * Cliente HTTP de Instagram.
 *
 * Estrategia multi-endpoint (por orden de prioridad):
 *   0. API pública (publicApi.js) — sin cookies, sin cuenta, sin riesgo de ban
 *   1. Búsqueda móvil + Reels endpoint (con cookies)
 *   2. Feed general filtrado a vídeos (con cookies)
 *   3. Endpoint web clásico (con cookies)
 */

const { enqueue } = require('../rateLimiter/rateLimiter')
const { getSearchHeaders, getProfileHeaders } = require('../utils/headers')
const { fetchPublicProfile } = require('./publicApi')

const SEARCH_URL   = 'https://www.instagram.com/web/search/topsearch/'
const WEB_PROF_URL = 'https://www.instagram.com/api/v1/users/web_profile_info/'
const MOB_USER_URL = 'https://i.instagram.com/api/v1/users/{id}/info/'
const MOB_FEED_URL = 'https://i.instagram.com/api/v1/feed/user/{id}/'
const MOB_REELS_URL = 'https://i.instagram.com/api/v1/clips/user/'

const MAX_RETRIES  = 1
const RETRY_DELAYS = [2_000, 4_000]
const RATE_LIMIT_WAIT = 10_000

// ── Helpers ───────────────────────────────────────────────────────────────────

function sleep(ms) { return new Promise(r => setTimeout(r, ms)) }

/** Convierte "511M followers" → 511000000 */
function parseSocialContext(ctx) {
    if (!ctx) return 0
    const m = ctx.match(/([\d.]+)([KMB]?)\s*followers/i)
    if (!m) return 0
    const n = parseFloat(m[1])
    const mult = m[2] === 'K' ? 1_000 : m[2] === 'M' ? 1_000_000 : m[2] === 'B' ? 1_000_000_000 : 1
    return Math.round(n * mult)
}

function getMobileHeaders() {
    const cookie = buildCookieString()
    return {
        'User-Agent':    'Instagram 275.0.0.27.98 Android (33/13; 420dpi; 1080x2400; samsung; SM-G991B; o1s; exynos2100; en_US; 458229258)',
        'Accept':        '*/*',
        'Accept-Language': 'en-US',
        'Accept-Encoding': 'gzip, deflate',
        'X-IG-App-ID':   process.env.IG_APP_ID ?? '936619743392459',
        'X-IG-Capabilities': '36r/F/8=',
        'X-IG-Connection-Type': 'WIFI',
        'X-IG-Bandwidth-Speed-KBPS': '-1.000',
        'X-IG-Bandwidth-TotalBytes-B': '0',
        'X-IG-Bandwidth-TotalTime-MS': '0',
        'X-FB-HTTP-Engine': 'Liger',
        'Connection':    'keep-alive',
        'Cookie':        cookie,
        'X-CSRFToken':   process.env.INSTAGRAM_CSRF_TOKEN ?? '',
        // Node.js fetch (undici) añade Sec-Fetch-Site: cross-site automáticamente.
        // Instagram bloquea eso con "SecFetch Policy violation". Sobreescribimos:
        'Sec-Fetch-Dest': 'empty',
        'Sec-Fetch-Mode': 'cors',
        'Sec-Fetch-Site': 'same-origin',
    }
}

function buildCookieString() {
    const { INSTAGRAM_SESSION_ID, INSTAGRAM_CSRF_TOKEN, INSTAGRAM_DS_USER_ID, INSTAGRAM_MID, INSTAGRAM_IG_DID } = process.env
    if (!INSTAGRAM_SESSION_ID || !INSTAGRAM_CSRF_TOKEN) return ''
    const parts = [`sessionid=${INSTAGRAM_SESSION_ID}`, `csrftoken=${INSTAGRAM_CSRF_TOKEN}`]
    if (INSTAGRAM_DS_USER_ID) parts.push(`ds_user_id=${INSTAGRAM_DS_USER_ID}`)
    if (INSTAGRAM_MID)        parts.push(`mid=${INSTAGRAM_MID}`)
    if (INSTAGRAM_IG_DID)     parts.push(`ig_did=${INSTAGRAM_IG_DID}`)
    return parts.join('; ')
}

async function fetchWithRetry(url, options, attempt = 0) {
    // Default timeout: 8s per request so the pipeline never hangs when Instagram drops the connection
    const signal = options.signal ?? AbortSignal.timeout(8_000)
    const res = await fetch(url, { ...options, signal })
    if (res.status === 429) {
        console.warn(`[instagram] 429. Esperando ${RATE_LIMIT_WAIT / 1000}s...`)
        await sleep(RATE_LIMIT_WAIT)
        return fetchWithRetry(url, options, attempt)
    }
    if (!res.ok) {
        if (attempt < MAX_RETRIES) {
            const delay = RETRY_DELAYS[attempt] ?? RETRY_DELAYS.at(-1)
            console.warn(`[instagram] HTTP ${res.status}. Reintentando en ${delay / 1000}s...`)
            await sleep(delay)
            return fetchWithRetry(url, options, attempt + 1)
        }
        const body = await res.text().catch(() => '')
        throw new Error(`HTTP ${res.status}: ${body.slice(0, 200)}`)
    }
    return res
}

// ── Búsqueda de usuarios ──────────────────────────────────────────────────────

function normalizeSearchUsers(data) {
    // Instagram returns either { users: [{user: {...}}] } or { users: [{pk, username, ...}] }
    const list = data.users ?? data.accounts ?? data.list ?? []
    if (!Array.isArray(list) || list.length === 0) return []
    return list.map(item => {
        // Support both wrapped { user: {...} } and direct user objects
        const user = (item.user && typeof item.user === 'object') ? item.user : item
        if (!user || !user.username) return null
        return {
            id:              user.pk ?? user.id ?? user.user_id ?? '',
            username:        user.username ?? '',
            full_name:       user.full_name ?? user.fullname ?? '',
            profile_pic_url: user.profile_pic_url ?? user.profile_pic ?? '',
            is_verified:     user.is_verified ?? false,
            is_private:      user.is_private ?? user.friendship_status?.is_private ?? false,
            followers_approx: parseSocialContext(user.social_context),
        }
    }).filter(Boolean)
}

const MOB_SEARCH_URL = 'https://i.instagram.com/api/v1/users/search/'

/** Búsqueda sin rate limiter — para el dropdown de autocompletado (rápido).
 *  Lanza web + mobile en paralelo y devuelve el primero que tenga resultados.
 *  El endpoint web está bloqueado en algunas IPs de datacenter, por eso el paralelo. */
async function searchUsersDirect(query) {
    const tryFetch = async (url, headers) => {
        try {
            const res = await fetch(url, { method: 'GET', headers, signal: AbortSignal.timeout(4_000) })
            if (!res.ok) return []
            const data = await res.json()
            return normalizeSearchUsers(data)
        } catch {
            return []
        }
    }

    const [webUsers, mobUsers] = await Promise.all([
        tryFetch(`${SEARCH_URL}?query=${encodeURIComponent(query)}&context=blended&rank_token=&include_reel=true`, getSearchHeaders()),
        tryFetch(`${MOB_SEARCH_URL}?q=${encodeURIComponent(query)}&count=10`, getMobileHeaders()),
    ])

    return webUsers.length ? webUsers : mobUsers
}

/** Búsqueda con rate limiter — para el pipeline de análisis de perfil */
async function searchUsers(query) {
    return enqueue(async () => {
        // Web endpoint (blocked from cloud IPs) — try fast, no retries
        try {
            const url = `${SEARCH_URL}?query=${encodeURIComponent(query)}&context=blended&rank_token=&include_reel=true`
            const res = await fetch(url, { method: 'GET', headers: getSearchHeaders(), signal: AbortSignal.timeout(3_000) })
            if (res.ok) {
                const data = await res.json()
                const users = normalizeSearchUsers(data)
                if (users.length > 0) return users
            }
        } catch { /* fall through to mobile */ }

        // Mobile endpoint — works from cloud IPs with app User-Agent
        const mobUrl = `${MOB_SEARCH_URL}?q=${encodeURIComponent(query)}&count=10`
        const res = await fetchWithRetry(mobUrl, { method: 'GET', headers: getMobileHeaders() })
        const data = await res.json()
        return normalizeSearchUsers(data)
    })
}

// ── Normalización de posts ────────────────────────────────────────────────────

function normalizePost(node) {
    // Soporte para formato web (GraphAPI) y móvil
    const caption =
        node.edge_media_to_caption?.edges?.[0]?.node?.text ??
        node.caption?.text ??
        ''

    const typename = node.__typename ?? (node.media_type === 2 ? 'GraphVideo' : node.media_type === 8 ? 'GraphSidecar' : 'GraphImage')
    const type =
        typename === 'GraphVideo' ? 'reel' :
        typename === 'GraphSidecar' ? 'carousel' :
        'image'

    return {
        id:        node.id ?? node.pk ?? '',
        shortcode: node.shortcode ?? node.code ?? '',
        url:       node.shortcode
                     ? `https://www.instagram.com/p/${node.shortcode}/`
                     : node.code
                     ? `https://www.instagram.com/p/${node.code}/`
                     : '',
        type,
        caption,
        likes:     node.edge_liked_by?.count ?? node.like_count ?? 0,
        comments:  node.edge_media_to_comment?.count ?? node.comment_count ?? 0,
        // play_count = vistas reales en Reels; video_view_count = vídeos normales
        views:     node.play_count ?? node.ig_play_count ?? node.video_view_count ?? node.view_count ?? 0,
        thumbnail: node.display_url ?? node.thumbnail_url ?? node.image_versions2?.candidates?.[0]?.url ?? '',
        video_url: node.video_url ?? node.video_versions?.[0]?.url ?? '',
        timestamp: node.taken_at_timestamp
                     ? new Date(node.taken_at_timestamp * 1000).toISOString()
                     : node.taken_at
                     ? new Date(node.taken_at * 1000).toISOString()
                     : '',
        is_video:  node.is_video ?? node.media_type === 2,
        duration:  node.video_duration ?? 0,
    }
}

// ── Feed con paginación ───────────────────────────────────────────────────────

/**
 * Obtiene posts de un usuario paginando hasta alcanzar el límite configurado.
 * La API móvil devuelve máx ~20 items por página y usa next_max_id como cursor.
 *
 * @param {string} userId
 * @param {string} username  (solo para logs)
 * @returns {Promise<object[]>}
 */
async function fetchMobileFeed(userId, username, limit) {
    limit          = limit ?? parseInt(process.env.POSTS_LIMIT ?? '50', 10)
    const pageSize = Math.min(limit, 20)   // Instagram devuelve máx ~20 por página
    const baseUrl  = MOB_FEED_URL.replace('{id}', userId)

    const allPosts = []
    let maxId      = null
    let page       = 0

    while (allPosts.length < limit) {
        const url = maxId
            ? `${baseUrl}?count=${pageSize}&max_id=${maxId}`
            : `${baseUrl}?count=${pageSize}`

        const res      = await enqueue(() => fetchWithRetry(url, { method: 'GET', headers: getMobileHeaders() }))
        const body     = await res.json()
        const items    = body?.items ?? []
        const moreAvail = body?.more_available ?? false
        const nextMaxId = body?.next_max_id ?? null

        const normalized = items.map(normalizePost).filter(p => p.id)
        allPosts.push(...normalized)
        page++

        console.log(`[instagram] Feed @${username} página ${page}: ${normalized.length} posts (total ${allPosts.length}/${limit})`)

        if (!moreAvail || !nextMaxId || normalized.length === 0) break
        maxId = nextMaxId
    }

    return allPosts.slice(0, limit)
}

// ── Reels (tab Clips/Reels del perfil) ────────────────────────────────────────

/**
 * Obtiene SOLO reels usando el endpoint de Clips.
 * A diferencia de fetchMobileFeed, aquí los items están envueltos en item.media
 * y la paginación usa paging_info.max_id.
 *
 * @param {string} userId
 * @param {string} username  (solo para logs)
 * @param {number} limit
 * @returns {Promise<object[]>}
 */
async function fetchReelsFeed(userId, username, limit) {
    limit          = limit ?? parseInt(process.env.POSTS_LIMIT ?? '50', 10)
    const pageSize = Math.min(limit, 20)

    const allReels = []
    let maxId      = null
    let page       = 0

    while (allReels.length < limit) {
        const params = new URLSearchParams({ target_user_id: String(userId), page_size: String(pageSize) })
        if (maxId) params.append('max_id', maxId)

        const res = await enqueue(() => fetchWithRetry(MOB_REELS_URL, {
            method:  'POST',
            headers: { ...getMobileHeaders(), 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
            body:    params.toString(),
        }))
        const body      = await res.json()
        const items     = body?.items ?? []
        const moreAvail = body?.paging_info?.more_available ?? false
        const nextMaxId = body?.paging_info?.max_id ?? null

        // Reels envuelven el objeto media en item.media
        const normalized = items.map(item => normalizePost(item.media ?? item)).filter(p => p.id)
        allReels.push(...normalized)
        page++

        console.log(`[instagram] Reels @${username} pág ${page}: ${normalized.length} reels (total ${allReels.length}/${limit})`)

        if (!moreAvail || !nextMaxId || normalized.length === 0) break
        maxId = nextMaxId
    }

    return allReels.slice(0, limit)
}

// ── Perfil completo (multi-endpoint) ──────────────────────────────────────────

/**
 * 0. API pública sin cookies (publicApi.js) — primera opción, sin riesgo de ban
 * 1. Busca el usuario por nombre exacto para obtener el ID (con cookies)
 * 2. Obtiene reels vía endpoint de Clips (tab Reels del perfil)
 * 3. Fallback a feed general filtrado a vídeos
 * 4. Fallback final al endpoint web
 */
async function fetchProfile(username, limit) {
    // ── Paso 0: API pública (sin cookies, sin cuenta) ─────────────────────────
    try {
        const result = await fetchPublicProfile(username, limit)
        if (result.posts.length > 0) {
            console.log(`[instagram] Public API OK: ${result.posts.length} reels para @${username}`)
            return result
        }
        console.warn('[instagram] Public API devolvió 0 reels, probando API móvil')
    } catch (e) {
        if (e.statusCode >= 400 && e.statusCode < 500) throw e   // cuenta privada / no existe
        if (e.docIdInvalid) console.warn('[instagram] ⚠️  doc_id de reels rotado — actualiza INSTAGRAM_REELS_DOC_ID')
        console.warn(`[instagram] Public API falló: ${e.message}`)
    }

    // ── Paso 1: buscar el usuario para obtener su ID (API móvil con cookies) ──
    let userId = null
    let searchUser = null

    try {
        const searchResults = await searchUsers(username)
        searchUser = searchResults.find(u => u.username.toLowerCase() === username.toLowerCase())
        if (searchUser) {
            userId = searchUser.id
            console.log(`[instagram] ID de @${username}: ${userId}`)
        }
    } catch (e) {
        console.warn(`[instagram] Search falló: ${e.message}`)
    }

    if (!userId) {
        // Fallback: endpoint web_profile_info
        return enqueue(() => fetchProfileWeb(username))
    }

    // ── Paso 2: reels vía endpoint de Clips (tab Reels del perfil) ──────────────
    let posts = []
    try {
        posts = await fetchReelsFeed(userId, username, limit)
        if (!posts.length) throw new Error('Sin reels en clips endpoint, probando feed general')
        console.log(`[instagram] Reels endpoint OK: ${posts.length} reels para @${username}`)
    } catch (e) {
        console.warn(`[instagram] Reels endpoint falló: ${e.message}`)
        // Fallback al feed general, filtrando solo vídeos
        try {
            const all = await fetchMobileFeed(userId, username, limit)
            posts = all.filter(p => p.type === 'reel')
            console.log(`[instagram] Feed general fallback: ${posts.length} reels de ${all.length} posts`)
        } catch (e2) {
            console.warn(`[instagram] Feed móvil falló: ${e2.message}`)
            // Fallback final al endpoint web
            try {
                const webResult = await enqueue(() => fetchProfileWeb(username))
                posts = webResult.posts.filter(p => p.type === 'reel')
            } catch {}
        }
    }

    // ── Construir profile (usando datos de search, sin request extra) ─────────
    const profile = {
        id:          userId,
        username:    searchUser?.username ?? username,
        full_name:   searchUser?.full_name ?? '',
        biography:   '',
        profile_pic: searchUser?.profile_pic_url ?? '',
        is_verified: searchUser?.is_verified ?? false,
        is_private:  false,
        followers:   searchUser?.followers_approx ?? 0,
        following:   0,
        post_count:  0,
        profile_url: `https://www.instagram.com/${username}/`,
    }

    return { profile, posts }
}

/** Endpoint web clásico como último recurso */
async function fetchProfileWeb(username) {
    const url = `${WEB_PROF_URL}?username=${encodeURIComponent(username)}`
    const res = await fetchWithRetry(url, { method: 'GET', headers: getProfileHeaders(username) })
    const body = await res.json()
    const user = body?.data?.user ?? body?.user ?? null
    if (!user) throw new Error(`Perfil no encontrado para @${username}`)
    if (user.is_private) throw new Error(`La cuenta @${username} es privada`)

    const profile = {
        id:          user.id ?? '',
        username:    user.username ?? username,
        full_name:   user.full_name ?? '',
        biography:   user.biography ?? '',
        profile_pic: user.profile_pic_url_hd ?? user.profile_pic_url ?? '',
        is_verified: user.is_verified ?? false,
        is_private:  false,
        followers:   user.edge_followed_by?.count ?? 0,
        following:   user.edge_follow?.count ?? 0,
        post_count:  user.edge_owner_to_timeline_media?.count ?? 0,
        profile_url: `https://www.instagram.com/${username}/`,
    }

    const edges = user.edge_owner_to_timeline_media?.edges ?? []
    const posts = edges.map(e => normalizePost(e.node)).filter(p => p.id)
    return { profile, posts }
}

module.exports = { searchUsers, searchUsersDirect, fetchProfile }
