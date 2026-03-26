'use strict'

/**
 * Análisis de contenido de posts de Instagram.
 *
 * Procesa captions para extraer:
 *   - hook (primera frase/línea)
 *   - longitud del texto
 *   - hashtags
 *   - menciones
 *   - emojis
 *   - palabras clave frecuentes
 *   - tipo de hook (pregunta, afirmación, cifra, etc.)
 *
 * Prepara el output para ser enviado a una IA externa.
 */

// Palabras vacías en español e inglés (stopwords)
const STOPWORDS = new Set([
    'a', 'al', 'ante', 'con', 'de', 'del', 'desde', 'el', 'en', 'entre',
    'es', 'esta', 'este', 'hay', 'la', 'las', 'le', 'les', 'lo', 'los',
    'me', 'mi', 'muy', 'no', 'o', 'para', 'pero', 'por', 'que', 'se',
    'si', 'su', 'sus', 'te', 'tu', 'una', 'uno', 'unos', 'y', 'ya',
    'the', 'a', 'an', 'and', 'are', 'as', 'at', 'be', 'been', 'but',
    'by', 'for', 'from', 'had', 'has', 'have', 'he', 'her', 'his', 'i',
    'if', 'in', 'is', 'it', 'its', 'of', 'on', 'or', 'our', 'she',
    'so', 'than', 'that', 'the', 'their', 'them', 'they', 'this', 'to',
    'was', 'we', 'were', 'will', 'with', 'you', 'your',
])

/** Extrae todos los emojis de un texto */
function extractEmojis(text) {
    const emojiRegex = /\p{Emoji_Presentation}|\p{Extended_Pictographic}/gu
    return [...(text.match(emojiRegex) ?? [])]
}

/** Extrae hashtags */
function extractHashtags(text) {
    return [...(text.match(/#[\w\u00C0-\u017F]+/g) ?? [])].map(h => h.slice(1).toLowerCase())
}

/** Extrae menciones */
function extractMentions(text) {
    return [...(text.match(/@[\w.]+/g) ?? [])].map(m => m.slice(1).toLowerCase())
}

/** Detecta el tipo de hook a partir de la primera frase */
function detectHookType(hook) {
    if (!hook) return 'unknown'
    const h = hook.trim()

    if (/\?/.test(h))                        return 'question'       // "¿Sabías que...?"
    if (/^\d+[\s\w]/.test(h))               return 'list'           // "5 razones por las que..."
    if (/\b(nunca|jamás|never)\b/i.test(h))  return 'negative'       // "Nunca pensé que..."
    if (/\b(secreto|secret|hack|truco)\b/i.test(h)) return 'secret'  // "El secreto de..."
    if (/\b(cómo|how to|cómo hacer)\b/i.test(h))   return 'howto'   // "Cómo hacer X en 30s"
    if (/\b(error|mistake|fallo)\b/i.test(h))       return 'mistake' // "El error que cometí"
    if (/\b(años|millones|mil|%)\b/i.test(h))       return 'stat'    // "Después de 10 años..."
    if (/!/.test(h))                                return 'exclamation'
    return 'statement'
}

/** Extrae palabras clave (filtra stopwords, min 4 chars) */
function extractKeywords(text, topN = 8) {
    const words = text
        .toLowerCase()
        .replace(/[^\w\s\u00C0-\u017F]/g, ' ')
        .split(/\s+/)
        .filter(w => w.length >= 4 && !STOPWORDS.has(w))

    const freq = {}
    for (const w of words) freq[w] = (freq[w] ?? 0) + 1

    return Object.entries(freq)
        .sort((a, b) => b[1] - a[1])
        .slice(0, topN)
        .map(([word, count]) => ({ word, count }))
}

/**
 * Analiza un caption completo.
 * @param {string} caption
 * @returns {object}
 */
function analyzeCaption(caption) {
    if (!caption) {
        return {
            hook: '',
            hook_type: 'unknown',
            word_count: 0,
            char_count: 0,
            hashtags: [],
            mentions: [],
            emojis: [],
            keywords: [],
            ai_prompt_data: null,
        }
    }

    // El hook es la primera línea no vacía
    const lines = caption.split('\n').map(l => l.trim()).filter(Boolean)
    const hook = lines[0] ?? ''
    const hookType = detectHookType(hook)

    const hashtags = extractHashtags(caption)
    const mentions = extractMentions(caption)
    const emojis = extractEmojis(caption)

    // Limpiamos la caption de hashtags y menciones para el conteo real de palabras
    const cleanText = caption
        .replace(/#[\w\u00C0-\u017F]+/g, '')
        .replace(/@[\w.]+/g, '')
        .trim()

    const words = cleanText.split(/\s+/).filter(Boolean)
    const keywords = extractKeywords(cleanText)

    return {
        hook,
        hook_type: hookType,
        word_count: words.length,
        char_count: caption.length,
        hashtags,
        mentions,
        emojis,
        emoji_count: emojis.length,
        keywords,
        line_count: lines.length,
        // Datos formateados para enviar a una IA
        ai_prompt_data: {
            hook,
            hook_type: hookType,
            structure: lines.slice(0, 5).join(' | '),
            top_keywords: keywords.slice(0, 5).map(k => k.word).join(', '),
            hashtag_count: hashtags.length,
            emoji_density: words.length > 0 ? (emojis.length / words.length).toFixed(2) : '0',
        },
    }
}

module.exports = { analyzeCaption, extractHashtags, extractEmojis, detectHookType }
