/**
 * Rule-based content analysis for a single viral post.
 * No AI calls — instant, runs synchronously inside the API route.
 */

import type { ScoredPost } from '@/lib/viral-analysis'

// ── Types ─────────────────────────────────────────────────────────────────────

export type VideoFormat =
    | 'list'
    | 'tutorial'
    | 'story'
    | 'reaction'
    | 'transformation'
    | 'review'
    | 'commentary'
    | 'challenge'
    | 'education'

export type EmotionalTrigger =
    | 'curiosity'
    | 'controversy'
    | 'relatability'
    | 'value'
    | 'fear'
    | 'humor'
    | 'inspiration'

export interface VideoContentAnalysis {
    post_id: string
    hook: string
    hook_type: string
    format: VideoFormat
    emotional_triggers: EmotionalTrigger[]
    structure: string[]           // e.g. ['Hook', 'Problem', 'Breakdown', 'CTA']
    topic_keywords: string[]
    viral_score: number
    engagement_rate: number
    views: number
}

// ── Format detection ──────────────────────────────────────────────────────────

const FORMAT_PATTERNS: Array<{ format: VideoFormat; re: RegExp }> = [
    { format: 'list',           re: /\b(\d+)\s+(tips?|ways?|reasons?|things?|steps?|mistakes?|secrets?|hacks?)/i },
    { format: 'tutorial',       re: /\bhow (to|i)\b|step[- ]by[- ]step|guide|tutorial|learn/i },
    { format: 'reaction',       re: /\bpov:?|that (feeling|moment)|when (you|i|we)\b/i },
    { format: 'transformation', re: /\bfrom\b.{1,40}\bto\b|\bbefore.{1,20}after\b|went from|turned into|i (gained|lost|quit)/i },
    { format: 'review',         re: /\breview|rating|honest|worth it|tried|tested|unboxing/i },
    { format: 'commentary',     re: /\bhot take|unpopular opinion|nobody (talks|says)|the truth about|let me explain/i },
    { format: 'challenge',      re: /\bchallenge|day \d+|trying|attempted|experiment/i },
    { format: 'education',      re: /\bdid you know|fun fact|science|explain|actually|the reason why/i },
    { format: 'story',          re: /\b(i was|i went|i lost|i found|i started|my story|storytime)\b/i },
]

function classifyFormat(caption: string): VideoFormat {
    for (const { format, re } of FORMAT_PATTERNS) {
        if (re.test(caption)) return format
    }
    // Default: if first-person → story, else commentary
    return /\bi\s+(was|went|had|did|said|felt)/i.test(caption) ? 'story' : 'commentary'
}

// ── Emotional trigger detection ───────────────────────────────────────────────

const TRIGGER_PATTERNS: Array<{ trigger: EmotionalTrigger; re: RegExp }> = [
    { trigger: 'curiosity',    re: /\?|secret|you won't believe|nobody knows|what (really|actually)|the real reason/i },
    { trigger: 'controversy',  re: /\bhot take|wrong|unpopular|controversial|stop doing|you're doing it wrong|overrated/i },
    { trigger: 'relatability', re: /\bwe (all|always)|everyone|you know when|same|relatable|every (time|day)|normal people/i },
    { trigger: 'value',        re: /\btip|how to|save|improve|better|learn|free|hack|trick|shortcut/i },
    { trigger: 'fear',         re: /\bmistake|danger|warning|never do|risk|stop|avoid|too late|scam|trap/i },
    { trigger: 'humor',        re: /😂|🤣|lol|lmao|funny|wait for it|plot twist|😅|💀/i },
    { trigger: 'inspiration',  re: /\bmotivat|you can|believe|success|achieve|dream|possible|mindset|level up/i },
]

function detectEmotionalTriggers(caption: string): EmotionalTrigger[] {
    return TRIGGER_PATTERNS
        .filter(({ re }) => re.test(caption))
        .map(({ trigger }) => trigger)
        .slice(0, 4) // max 4 triggers
}

// ── Hook extraction ───────────────────────────────────────────────────────────

function extractHook(caption: string): { text: string; type: string } {
    // First non-empty line or first 120 chars
    const firstLine = caption.split(/\n/).find(l => l.trim())?.trim() ?? caption.slice(0, 120)
    const hook = firstLine.slice(0, 120)

    let hookType = 'bold_statement'
    if (hook.includes('?'))                    hookType = 'question'
    else if (/never|nobody|stop|wrong/i.test(hook)) hookType = 'contrarian'
    else if (/\d+\s+(ways?|tips?|things?)/i.test(hook)) hookType = 'list'
    else if (/^(i |my |one day|last week)/i.test(hook)) hookType = 'story'
    else if (/how i|from.{1,30}to\b/i.test(hook)) hookType = 'transformation'
    else if (/pov:|when you/i.test(hook))       hookType = 'relatable'

    return { text: hook, type: hookType }
}

// ── Structure inference ───────────────────────────────────────────────────────

function inferStructure(caption: string, format: VideoFormat): string[] {
    const hasQuestion   = /\?/.test(caption)
    const hasList       = /\d\.|•|-\s|\n\n/.test(caption)
    const hasCta        = /follow|subscribe|comment|link in bio|click|save|share|try/i.test(caption)
    const hasProblem    = /problem|struggle|issue|mistake|wrong/i.test(caption)
    const hasTransition = /but|however|then|so|that's when|until/i.test(caption)

    if (format === 'list')           return ['Hook', 'List Breakdown', hasCta ? 'CTA' : 'Payoff']
    if (format === 'tutorial')       return ['Hook', 'Setup', 'Steps', hasCta ? 'CTA' : 'Result']
    if (format === 'transformation') return ['Hook', 'Before State', 'Turning Point', 'After State', hasCta ? 'CTA' : '']
    if (format === 'story')          return ['Hook', hasProblem ? 'Problem' : 'Setup', hasTransition ? 'Turning Point' : 'Development', 'Resolution']
    if (format === 'reaction')       return ['Setup', 'Reaction', 'Commentary']
    if (format === 'commentary')     return hasQuestion ? ['Bold Claim', 'Evidence', 'Conclusion'] : ['Opinion', 'Reasoning', 'Takeaway']

    // Generic fallback
    const structure = ['Hook']
    if (hasProblem)    structure.push('Problem')
    if (hasList)       structure.push('Breakdown')
    else               structure.push('Development')
    if (hasCta)        structure.push('CTA')
    else               structure.push('Payoff')
    return structure
}

// ── Keyword extraction ────────────────────────────────────────────────────────

const STOP_WORDS = new Set([
    'i', 'me', 'my', 'you', 'your', 'we', 'they', 'it', 'is', 'are', 'was',
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
    'of', 'with', 'this', 'that', 'how', 'what', 'when', 'if', 'do', 'did',
    'have', 'has', 'had', 'can', 'will', 'just', 'about', 'be', 'so', 'not',
])

function extractTopicKeywords(caption: string, hashtags: string[]): string[] {
    // Start with hashtags (already topic-relevant)
    const fromHashtags = hashtags.slice(0, 5)

    // Extract meaningful words from caption
    const words = caption
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter(w => w.length > 4 && !STOP_WORDS.has(w))

    // Count frequency
    const freq = new Map<string, number>()
    for (const w of words) freq.set(w, (freq.get(w) ?? 0) + 1)

    const topWords = Array.from(freq.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([w]) => w)

    return Array.from(new Set([...fromHashtags, ...topWords])).slice(0, 8)
}

// ── Public API ────────────────────────────────────────────────────────────────

export function analyzePostContent(post: ScoredPost): VideoContentAnalysis {
    const caption = post.caption ?? ''
    const { text: hook, type: hookType } = extractHook(caption)
    const format = classifyFormat(caption)
    const emotional_triggers = detectEmotionalTriggers(caption)
    const structure = inferStructure(caption, format)
    const topic_keywords = extractTopicKeywords(caption, post.hashtags ?? [])

    return {
        post_id: post.video_id,
        hook,
        hook_type: hookType,
        format,
        emotional_triggers,
        structure: structure.filter(Boolean),
        topic_keywords,
        viral_score: post.viral_score,
        engagement_rate: post.engagement_rate,
        views: post.views,
    }
}
