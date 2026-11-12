import data from '@/lib/data/current_trends.json'

export type TrendPlatform = 'tiktok' | 'instagram' | 'youtube'

interface Trend {
    id: string
    platform: 'tiktok' | 'instagram' | 'both'
    type: string
    name: string
    description: string
    audio?: string
    hashtags?: string[]
    stage: string
    validUntil: string
    niches: string[]
    sources: string[]
}

interface TrendsFile {
    asOf: string
    signals: Record<string, string[]>
    trends: Trend[]
}

const file = data as unknown as TrendsFile

// The file is curated by hand: never inject data older than this, whatever the item dates say
export const TRENDS_STALE_AFTER_DAYS = 30
const DAY_MS = 86_400_000
const STAGE_ORDER: Record<string, number> = { peaking: 0, rising: 1, early: 2, fading: 3 }

interface TrendOptions {
    platform?: TrendPlatform
    niche?: string
    now?: Date
    limit?: number
}

/** Whole days since the curated file was last refreshed */
export function getTrendsAgeDays(now: Date = new Date()): number {
    return Math.floor((now.getTime() - new Date(`${file.asOf}T00:00:00Z`).getTime()) / DAY_MS)
}

export const TRENDS_AS_OF = file.asOf

/** Unique sources behind a set of trends, for attribution links */
export function getTrendSources(trends: Trend[]): Array<{ id: string; title: string; url: string }> {
    const sources = (data as unknown as { sources: Record<string, { title: string; url: string }> }).sources
    const ids = [...new Set(trends.flatMap(t => t.sources))]
    return ids.filter(id => sources[id]).map(id => ({ id, ...sources[id] }))
}

export function detectTrendPlatform(platformInput: string | undefined, slug: string): TrendPlatform | undefined {
    const candidate = (platformInput ?? '').toLowerCase()
    if (candidate === 'tiktok' || candidate === 'instagram' || candidate === 'youtube') return candidate
    if (slug.startsWith('tiktok-')) return 'tiktok'
    if (slug.startsWith('instagram-')) return 'instagram'
    if (slug.startsWith('youtube-')) return 'youtube'
    return undefined
}

export function getActiveTrends(options: TrendOptions = {}): Trend[] {
    const now = options.now ?? new Date()
    const asOf = new Date(`${file.asOf}T00:00:00Z`)
    if (now.getTime() - asOf.getTime() > TRENDS_STALE_AFTER_DAYS * DAY_MS) return []

    const today = now.toISOString().slice(0, 10)
    const niche = (options.niche ?? '').toLowerCase().trim()
    const nicheScore = (t: Trend) => (niche && t.niches.some(n => niche.includes(n) || n.includes(niche)) ? 0 : 1)

    return file.trends
        .filter(t => t.validUntil >= today)
        .filter(t => !options.platform || t.platform === 'both' || t.platform === options.platform)
        .sort((a, b) => nicheScore(a) - nicheScore(b) || (STAGE_ORDER[a.stage] ?? 9) - (STAGE_ORDER[b.stage] ?? 9))
        .slice(0, options.limit ?? 6)
}

/** Prompt block with dated trend context, or '' when the data is stale or nothing applies. */
export function getCurrentTrendsContext(options: TrendOptions = {}): string {
    const trends = getActiveTrends(options)
    if (!trends.length) return ''

    const lines = trends.map(t => {
        const extras = [t.audio && `audio: ${t.audio}`, t.hashtags?.length && `hashtags: ${t.hashtags.join(' ')}`]
            .filter(Boolean)
            .join('; ')
        return `- ${t.name} [${t.platform}, ${t.stage}]: ${t.description}${extras ? ` (${extras})` : ''}`
    })
    const signals = options.platform ? (file.signals[options.platform] ?? []).slice(0, 2).map(s => `- ${s}`) : []

    return [
        `CURRENT TRENDS (as of ${file.asOf}, from public trend trackers; approximate). Use them for timely angles when they fit the brief; never invent view counts or claim a trend that does not fit.`,
        ...lines,
        ...signals,
    ].join('\n')
}
