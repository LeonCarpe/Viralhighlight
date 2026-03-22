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
    | 'debate'
    | 'comparison'
    | 'behind_scenes'
    | 'Q&A'
    | 'rant'

export type EmotionalTrigger =
    | 'curiosity'
    | 'controversy'
    | 'relatability'
    | 'value'
    | 'fear'
    | 'humor'
    | 'inspiration'
    | 'nostalgia'
    | 'social_proof'
    | 'fomo'
    | 'envy'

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
    { format: 'list',           re: /\b(\d+)\s+(tips?|ways?|reasons?|things?|steps?|mistakes?|secrets?|hacks?|rules?|signs?|facts?)/i },
    { format: 'tutorial',       re: /\bhow (to|i)\b|step[- ]by[- ]step|guide|tutorial|learn how|walkthrough/i },
    { format: 'reaction',       re: /\bpov:?|that (feeling|moment)|when (you|i|we)\b|imagine if/i },
    { format: 'transformation', re: /\bfrom\b.{1,40}\bto\b|\bbefore.{1,20}after\b|went from|turned into|i (gained|lost|quit|went|became)/i },
    { format: 'review',         re: /\breview|rating|honest|worth it|tried|tested|unboxing|verdict|after using/i },
    { format: 'debate',         re: /\bvs\.?|versus|or not|should you|is it worth|the debate|fight between|which is better/i },
    { format: 'comparison',     re: /\bcompare|comparison|difference between|[ab] vs [ab]|option [ab]|both|either/i },
    { format: 'commentary',     re: /\bhot take|unpopular opinion|nobody (talks|says)|the truth about|let me explain|my take/i },
    { format: 'challenge',      re: /\bchallenge|day \d+|trying|attempted|experiment|30[- ]day|7[- ]day/i },
    { format: 'education',      re: /\bdid you know|fun fact|science|explain|actually|the reason why|here's why|spoiler/i },
    { format: 'behind_scenes',  re: /\bbehind the scenes?|behind-the-scenes|what (really|actually) happens|day in (my|the) life|making of|process/i },
    { format: 'Q&A',            re: /\bq&a|q and a|answering your|you asked|common questions|faqs?\b/i },
    { format: 'rant',           re: /\brant|i'm (sick|tired) of|stop (doing|saying)|enough|vent|unpopular|angry|frustrated/i },
    { format: 'story',          re: /\b(i was|i went|i lost|i found|i started|my story|storytime|true story|what happened)\b/i },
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
    { trigger: 'curiosity',    re: /\?|secret|you won't believe|nobody knows|what (really|actually)|the real reason|find out|wait for it/i },
    { trigger: 'controversy',  re: /\bhot take|wrong|unpopular|controversial|stop doing|you're doing it wrong|overrated|disagree/i },
    { trigger: 'relatability', re: /\bwe (all|always)|everyone|you know when|same|relatable|every (time|day)|normal people|feel seen/i },
    { trigger: 'value',        re: /\btip|how to|save|improve|better|learn|free|hack|trick|shortcut|resource|tool/i },
    { trigger: 'fear',         re: /\bmistake|danger|warning|never do|risk|stop|avoid|too late|scam|trap|losing|cost(ing) you/i },
    { trigger: 'humor',        re: /😂|🤣|lol|lmao|funny|wait for it|plot twist|😅|💀|🤡|not like this/i },
    { trigger: 'inspiration',  re: /\bmotivat|you can|believe|success|achieve|dream|possible|mindset|level up|proud|journey/i },
    { trigger: 'nostalgia',    re: /\bremember when|back in|used to|miss|throwback|old days|before [a-z]+ was|simpler times/i },
    { trigger: 'social_proof', re: /\b\d[\d,k+]+ (people|creators|accounts|followers|views)|viral|went from|case study|they all/i },
    { trigger: 'fomo',         re: /\beveryone is|trending|right now|only window|last chance|before it's (over|gone|too late)|early/i },
    { trigger: 'envy',         re: /\bthis creator|she made|he earned|went from \d|gained \d|imagine making|they have \d/i },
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
    if (hook.includes('?'))                                           hookType = 'question'
    else if (/never|nobody|stop|wrong|unpopular|hot take/i.test(hook))   hookType = 'contrarian'
    else if (/\d+\s+(ways?|tips?|things?|rules?|secrets?|signs?)/i.test(hook)) hookType = 'list'
    else if (/^(i |my |one day|last week|last year)/i.test(hook))     hookType = 'story'
    else if (/how i|from.{1,30}to\b|went from|before.*after/i.test(hook)) hookType = 'transformation'
    else if (/pov:|when you|if you're/i.test(hook))                   hookType = 'relatable'
    else if (/i analyzed|i tested|i tried|i spent \d/i.test(hook))   hookType = 'data_reveal'
    else if (/\bvs\.?\b|versus|or not|which is/i.test(hook))          hookType = 'comparison'
    else if (/the truth|what nobody|the real|what really/i.test(hook)) hookType = 'revelation'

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
