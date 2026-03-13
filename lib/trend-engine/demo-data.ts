// Pre-computed trend report from the viral library database.
// Importing at module level avoids recomputing on every request.
import { viralLibraryDB } from '@/lib/data/viral-library-db'
import { analyzeContent } from './analyzer'
import { getHookText, getFormatText, getTopicText, getNamedTrendText, type Locale } from './translations'
import type { TrendReport } from './types'

let _cached: TrendReport | null = null
const _localizedCache: Partial<Record<Locale, TrendReport>> = {}

function getBaseReport(): TrendReport {
    if (!_cached) {
        _cached = analyzeContent(viralLibraryDB)
    }
    return _cached
}

function localizeReport(report: TrendReport, locale: Locale): TrendReport {
    return {
        ...report,
        hookTrends: report.hookTrends.map(h => {
            const tx = getHookText(h.id, locale)
            return tx ? { ...h, template: tx.template, description: tx.description, whyItWorks: tx.whyItWorks } : h
        }),
        formatTrends: report.formatTrends.map(f => {
            const tx = getFormatText(f.id, locale)
            return tx ? { ...f, name: tx.name, description: tx.description, whyItWorks: tx.whyItWorks } : f
        }),
        topicTrends: report.topicTrends.map(t => {
            const tx = getTopicText(t.id, locale)
            return tx ? { ...t, topic: tx.topic, description: tx.description } : t
        }),
        overallTrends: report.overallTrends.map(ot => {
            const tx = getNamedTrendText(ot.id, locale)
            return tx ? { ...ot, name: tx.name, description: tx.description, whyEmerging: tx.whyEmerging, actionableInsight: tx.actionableInsight } : ot
        }),
    }
}

export function getTrendReport(locale: Locale = 'en'): TrendReport {
    const base = getBaseReport()
    if (locale === 'en') return base
    if (!_localizedCache[locale]) {
        _localizedCache[locale] = localizeReport(base, locale)
    }
    return _localizedCache[locale]!
}
