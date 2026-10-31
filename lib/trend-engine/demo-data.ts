// Pre-computed trend report from the viral library database.
// Importing at module level avoids recomputing on every request.
import { viralLibraryDB } from '@/lib/data/viral-library-db'
import { analyzeContent } from './analyzer'
import { getServerTranslator, type ServerTranslator } from '@/lib/i18n/messages'
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/locales'
import type { TrendReport } from './types'

let _cached: TrendReport | null = null
const _localizedCache: Partial<Record<Locale, TrendReport>> = {}

function getBaseReport(): TrendReport {
    if (!_cached) {
        _cached = analyzeContent(viralLibraryDB)
    }
    return _cached
}

// Display copy lives in messages under trend_engine.*; the analyzer's English stays as fallback
function localizeReport(report: TrendReport, t: ServerTranslator): TrendReport {
    const text = (group: string, id: string, field: string, fallback: string) => {
        const key = `${group}.${id}.${field}`
        const value = t(key)
        return value === `trend_engine.${key}` ? fallback : value
    }
    return {
        ...report,
        hookTrends: report.hookTrends.map(h => ({
            ...h,
            template: text('hooks', h.id, 'template', h.template),
            description: text('hooks', h.id, 'description', h.description),
            whyItWorks: text('hooks', h.id, 'whyItWorks', h.whyItWorks),
        })),
        formatTrends: report.formatTrends.map(f => ({
            ...f,
            name: text('formats', f.id, 'name', f.name),
            description: text('formats', f.id, 'description', f.description),
            whyItWorks: text('formats', f.id, 'whyItWorks', f.whyItWorks),
        })),
        topicTrends: report.topicTrends.map(tp => ({
            ...tp,
            topic: text('topics', tp.id, 'topic', tp.topic),
            description: text('topics', tp.id, 'description', tp.description),
        })),
        overallTrends: report.overallTrends.map(ot => ({
            ...ot,
            name: text('named_trends', ot.id, 'name', ot.name),
            description: text('named_trends', ot.id, 'description', ot.description),
            whyEmerging: text('named_trends', ot.id, 'whyEmerging', ot.whyEmerging),
            actionableInsight: text('named_trends', ot.id, 'actionableInsight', ot.actionableInsight),
        })),
    }
}

// English report, used by API routes and as the computation base
export function getTrendReport(): TrendReport {
    return getBaseReport()
}

export async function getLocalizedTrendReport(locale: Locale): Promise<TrendReport> {
    const base = getBaseReport()
    if (locale === DEFAULT_LOCALE) return base
    const cached = _localizedCache[locale]
    if (cached) return cached
    const localized = localizeReport(base, await getServerTranslator(locale, 'trend_engine'))
    _localizedCache[locale] = localized
    return localized
}
