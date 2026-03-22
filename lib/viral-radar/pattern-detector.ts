/**
 * Cross-video pattern detection.
 * Aggregates VideoContentAnalysis from multiple viral posts to find
 * what hook types, formats, and emotional triggers consistently drive performance.
 */

import type { VideoContentAnalysis, VideoFormat, EmotionalTrigger } from './content-analyzer'

// ── Types ─────────────────────────────────────────────────────────────────────

export interface FrequencyEntry<T> {
    value: T
    count: number
    percentage: number
    example?: string   // example hook that used this pattern
}

export interface PatternReport {
    /** Most frequent hook types, sorted by count */
    top_hook_types: FrequencyEntry<string>[]
    /** Most frequent video formats */
    top_formats: FrequencyEntry<VideoFormat>[]
    /** Most effective emotional triggers (weighted by viral_score) */
    top_emotional_triggers: FrequencyEntry<EmotionalTrigger>[]
    /** Most common structure, assembled from highest-frequency segments */
    winning_structure: string[]
    /** Top recurring topic keywords */
    common_topics: string[]
    /** Human-readable insights for the UI */
    insights: string[]
    /** Avg viral score of analyzed videos */
    avg_viral_score: number
    /** Avg engagement rate of analyzed videos */
    avg_engagement_rate: number
    /** Avg views of analyzed videos */
    avg_views: number
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function topByCount<T>(
    items: T[],
    examples?: Map<T, string>,
    topN = 3
): FrequencyEntry<T>[] {
    const freq = new Map<T, number>()
    for (const item of items) freq.set(item, (freq.get(item) ?? 0) + 1)

    return Array.from(freq.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, topN)
        .map(([value, count]) => ({
            value,
            count,
            percentage: Math.round((count / items.length) * 100),
            example: examples?.get(value),
        }))
}

function topWeighted<T>(
    pairs: Array<{ value: T; weight: number }>,
    examples?: Map<T, string>,
    topN = 3
): FrequencyEntry<T>[] {
    const scoreSum = new Map<T, number>()
    const countMap = new Map<T, number>()

    for (const { value, weight } of pairs) {
        scoreSum.set(value, (scoreSum.get(value) ?? 0) + weight)
        countMap.set(value, (countMap.get(value) ?? 0) + 1)
    }

    const total = pairs.length || 1
    return Array.from(scoreSum.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, topN)
        .map(([value, sum]) => ({
            value,
            count: countMap.get(value) ?? 0,
            percentage: Math.round(((countMap.get(value) ?? 0) / total) * 100),
            example: examples?.get(value),
        }))
}

function buildWinningStructure(analyses: VideoContentAnalysis[]): string[] {
    // Collect all structure segments
    const segFreq = new Map<string, number>()
    const posFreq = new Map<string, Map<number, number>>() // segment → position → count

    for (const a of analyses) {
        a.structure.forEach((seg, idx) => {
            segFreq.set(seg, (segFreq.get(seg) ?? 0) + 1)
            if (!posFreq.has(seg)) posFreq.set(seg, new Map())
            const pMap = posFreq.get(seg)!
            pMap.set(idx, (pMap.get(idx) ?? 0) + 1)
        })
    }

    // Keep segments that appear in >50% of videos
    const threshold = Math.ceil(analyses.length * 0.4)
    const common = Array.from(segFreq.entries())
        .filter(([, count]) => count >= threshold)
        .map(([seg]) => seg)

    // Sort by average position
    common.sort((a, b) => {
        const avgPos = (seg: string) => {
            const pMap = posFreq.get(seg)!
            let total = 0, count = 0
            pMap.forEach((c, pos) => { total += pos * c; count += c })
            return count ? total / count : 99
        }
        return avgPos(a) - avgPos(b)
    })

    // Ensure Hook is first
    if (!common.includes('Hook') && analyses.length > 0) {
        common.unshift('Hook')
    }

    return common.length >= 2 ? common : ['Hook', 'Development', 'Payoff']
}

function buildInsights(
    report: Omit<PatternReport, 'insights'>,
    count: number
): string[] {
    const insights: string[] = []
    const top = report.top_formats[0]
    const topHook = report.top_hook_types[0]
    const topTrigger = report.top_emotional_triggers[0]

    if (count >= 2 && top) {
        insights.push(
            `${top.percentage}% of viral posts use the "${top.value}" format — your audience responds best to this style.`
        )
    }

    if (topHook) {
        insights.push(
            `The "${topHook.value}" hook pattern appeared in ${topHook.count} out of ${count} viral videos — use it to open your next post.`
        )
    }

    if (topTrigger) {
        insights.push(
            `"${topTrigger.value}" is the dominant emotional driver in this account's viral content.`
        )
    }

    if (report.avg_views > 0) {
        insights.push(
            `Viral posts average ${Math.round(report.avg_views / 1000)}K views vs the account baseline — ${Math.round(report.avg_viral_score)}/100 viral score.`
        )
    }

    if (report.common_topics.length > 0) {
        insights.push(
            `Top topic clusters: ${report.common_topics.slice(0, 4).join(', ')} — focus content around these keywords.`
        )
    }

    return insights
}

// ── Public API ────────────────────────────────────────────────────────────────

export function detectPatterns(analyses: VideoContentAnalysis[]): PatternReport {
    if (!analyses.length) {
        return {
            top_hook_types: [], top_formats: [], top_emotional_triggers: [],
            winning_structure: ['Hook', 'Development', 'Payoff'],
            common_topics: [], insights: [], avg_viral_score: 0,
            avg_engagement_rate: 0, avg_views: 0,
        }
    }

    // Build example maps (hook text for each type/format)
    const hookExamples = new Map<string, string>()
    const formatExamples = new Map<VideoFormat, string>()

    for (const a of analyses) {
        if (!hookExamples.has(a.hook_type))  hookExamples.set(a.hook_type, a.hook)
        if (!formatExamples.has(a.format))   formatExamples.set(a.format, a.hook)
    }

    const hookTypes = analyses.map(a => a.hook_type)
    const formats   = analyses.map(a => a.format)

    // Weight triggers by viral score of the video they appeared in
    const triggerPairs = analyses.flatMap(a =>
        a.emotional_triggers.map(t => ({ value: t, weight: a.viral_score }))
    )

    const allTopics = analyses.flatMap(a => a.topic_keywords)
    const topicFreq = new Map<string, number>()
    for (const t of allTopics) topicFreq.set(t, (topicFreq.get(t) ?? 0) + 1)
    const common_topics = Array.from(topicFreq.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([t]) => t)

    const avg_viral_score    = analyses.reduce((s, a) => s + a.viral_score, 0) / analyses.length
    const avg_engagement_rate = analyses.reduce((s, a) => s + a.engagement_rate, 0) / analyses.length
    const avg_views          = analyses.reduce((s, a) => s + a.views, 0) / analyses.length

    const partial: Omit<PatternReport, 'insights'> = {
        top_hook_types:          topByCount(hookTypes, hookExamples, 4),
        top_formats:             topByCount(formats, formatExamples, 4),
        top_emotional_triggers:  topWeighted(triggerPairs, undefined, 4),
        winning_structure:       buildWinningStructure(analyses),
        common_topics,
        avg_viral_score,
        avg_engagement_rate,
        avg_views,
    }

    return { ...partial, insights: buildInsights(partial, analyses.length) }
}
