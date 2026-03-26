'use strict'

/**
 * Motor de análisis viral.
 *
 * Calcula:
 *   - engagement rate por post
 *   - viral score (0–100) comparando cada post con la media de la cuenta
 *   - top 3 posts más virales
 *   - baseline de la cuenta
 *
 * No llama a ninguna IA. Prepara un objeto ai_context listo para enviar
 * a GPT-4o-mini / Claude si el caller lo desea.
 */

const { analyzeCaption } = require('../utils/contentAnalyzer')

// ── Cálculos base ─────────────────────────────────────────────────────────────

/**
 * Engagement rate = (likes + comments) / followers
 * Para posts de video, si hay views disponibles usamos views como denominador
 * porque es más representativo del alcance real.
 */
function calcEngagementRate(post, followers) {
    const interactions = post.likes + post.comments
    if (post.views > 0) {
        // Video: ER sobre views (más preciso que sobre followers)
        return followers > 0 ? interactions / followers : 0
    }
    return followers > 0 ? interactions / followers : 0
}

/**
 * Calcula el baseline de la cuenta a partir de todos los posts.
 * El baseline es el promedio de cada métrica.
 */
function computeBaseline(posts, followers) {
    if (!posts.length) return null

    const totals = posts.reduce(
        (acc, p) => ({
            likes:    acc.likes + p.likes,
            comments: acc.comments + p.comments,
            views:    acc.views + p.views,
            er:       acc.er + calcEngagementRate(p, followers),
        }),
        { likes: 0, comments: 0, views: 0, er: 0 }
    )

    const n = posts.length
    return {
        avg_likes:    Math.round(totals.likes / n),
        avg_comments: Math.round(totals.comments / n),
        avg_views:    Math.round(totals.views / n),
        avg_er:       totals.er / n,
        posts_count:  n,
    }
}

/**
 * Viral score histórico (0–100).
 *
 * Compara el post con el baseline de la cuenta usando una curva logarítmica.
 * Para posts con views = 0 (imágenes) usa likes como métrica principal.
 *
 * Escala:
 *   1x media  → ~23  (normal)
 *   3x media  → ~45  (rising)
 *   5x media  → ~63  (viral)
 *   10x media → ~79  (viral)
 *   20x media → 100  (high_viral)
 */
function calcViralScore(post, baseline) {
    if (!baseline) return 0

    const isVideo = post.views > 0
    const metric  = isVideo ? post.views : post.likes
    const base    = isVideo
        ? (baseline.avg_views || baseline.avg_likes)
        : (baseline.avg_likes || baseline.avg_views)

    if (!base || !metric) return 0

    const multiplier = metric / base
    const capped = Math.min(multiplier, 20)
    const score = Math.min(Math.round(25 * Math.log(capped + 1) / Math.log(21) * 4), 100)
    return score
}

function getViralStatus(score) {
    if (score >= 85) return 'high_viral'
    if (score >= 70) return 'viral'
    if (score >= 45) return 'rising'
    return 'normal'
}

// ── Pipeline completo ─────────────────────────────────────────────────────────

/**
 * Analiza todos los posts de una cuenta.
 * @param {object} profile
 * @param {object[]} posts
 * @returns {object}
 */
function analyzeAccount(profile, posts) {
    const followers = profile.followers ?? 0
    const baseline = computeBaseline(posts, followers)

    const scoredPosts = posts.map(post => {
        const viral_score   = calcViralScore(post, baseline)
        const viral_status  = getViralStatus(viral_score)
        const er            = calcEngagementRate(post, followers)
        const content       = analyzeCaption(post.caption)
        const multiplier    = baseline
            ? (post.views > 0
                ? (baseline.avg_views > 0 ? post.views / baseline.avg_views : 1)
                : (baseline.avg_likes > 0 ? post.likes / baseline.avg_likes : 1))
            : 1

        return {
            ...post,
            viral_score,
            viral_status,
            engagement_rate: parseFloat(er.toFixed(4)),
            views_multiplier: parseFloat(multiplier.toFixed(2)),
            content_analysis: content,
        }
    })

    // Ordenar por viral_score desc
    const sorted = [...scoredPosts].sort((a, b) => b.viral_score - a.viral_score)
    const viral_posts   = sorted.filter(p => p.viral_score >= 45)
    const top3          = sorted.slice(0, 3)

    // Contexto preparado para IA (sin llamar a ninguna IA)
    const ai_context = {
        account_summary: {
            username:  profile.username,
            followers: profile.followers,
            avg_er:    baseline ? parseFloat((baseline.avg_er * 100).toFixed(2)) : 0,
            avg_views: baseline?.avg_views ?? 0,
            avg_likes: baseline?.avg_likes ?? 0,
        },
        top_viral_posts: top3.map(p => ({
            url:          p.url,
            type:         p.type,
            viral_score:  p.viral_score,
            views:        p.views,
            likes:        p.likes,
            hook:         p.content_analysis?.hook ?? '',
            hook_type:    p.content_analysis?.hook_type ?? '',
            top_keywords: p.content_analysis?.keywords?.slice(0, 5).map(k => k.word) ?? [],
            hashtags:     p.content_analysis?.hashtags?.slice(0, 5) ?? [],
        })),
        patterns: {
            most_common_hook_type: getMostCommon(top3.map(p => p.content_analysis?.hook_type)),
            most_used_hashtags:    getMostCommonHashtags(sorted.slice(0, 6)),
            avg_caption_words:     Math.round(
                scoredPosts.reduce((s, p) => s + (p.content_analysis?.word_count ?? 0), 0) / scoredPosts.length
            ),
        },
    }

    return {
        profile: {
            ...profile,
            baseline,
        },
        all_posts:   scoredPosts,
        viral_posts,
        top3,
        total:       posts.length,
        viral_count: viral_posts.length,
        ai_context,
    }
}

// ── Helpers internos ──────────────────────────────────────────────────────────

function getMostCommon(arr) {
    if (!arr.length) return null
    const freq = {}
    for (const v of arr) if (v) freq[v] = (freq[v] ?? 0) + 1
    return Object.entries(freq).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null
}

function getMostCommonHashtags(posts) {
    const freq = {}
    for (const p of posts) {
        for (const tag of (p.content_analysis?.hashtags ?? [])) {
            freq[tag] = (freq[tag] ?? 0) + 1
        }
    }
    return Object.entries(freq)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([tag]) => tag)
}

module.exports = { analyzeAccount, computeBaseline, calcViralScore }
