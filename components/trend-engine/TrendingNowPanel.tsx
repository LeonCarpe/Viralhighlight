import { getTranslations } from 'next-intl/server'
import { LOCALE_TAGS, toLocale } from '@/lib/i18n/locales'
import { getActiveTrends, getTrendSources, TRENDS_AS_OF } from '@/lib/data/current-trends'

const PLATFORMS = [
    { id: 'tiktok', label: 'TikTok' },
    { id: 'instagram', label: 'Instagram' },
] as const

const STAGES = ['peaking', 'rising', 'early', 'fading'] as const
type Stage = (typeof STAGES)[number]
const isStage = (value: string): value is Stage => (STAGES as readonly string[]).includes(value)

/** Dated, sourced snapshot of what is trending on TikTok and Instagram (curated, see lib/data/current_trends.json) */
export default async function TrendingNowPanel({ locale }: { locale: string }) {
    const columns = PLATFORMS.map(p => ({ ...p, trends: getActiveTrends({ platform: p.id, limit: 8 }) }))
    const shown = columns.flatMap(c => c.trends)
    if (!shown.length) return null

    const t = await getTranslations({ locale, namespace: 'trend_discovery' })
    const date = new Date(`${TRENDS_AS_OF}T12:00:00Z`).toLocaleDateString(LOCALE_TAGS[toLocale(locale)], {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
    })

    return (
        <section className="ed-wrap py-12" aria-labelledby="trending-now-title">
            <h2 id="trending-now-title" className="ed-h2">
                {t('now_title')}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-600">{t('now_subtitle', { date })}</p>

            <div className="mt-8 grid gap-10 md:grid-cols-2">
                {columns.map(column => (
                    <div key={column.id}>
                        <h3 className="ed-meta mb-3">{column.label}</h3>
                        <ul className="border-t border-zinc-900/20">
                            {column.trends.map(trend => (
                                <li key={trend.id} className="border-b border-zinc-900/20 py-4">
                                    <div className="flex flex-wrap items-center gap-2">
                                        {isStage(trend.stage) && (
                                            <span className="ed-tag">{t(`now_stage_${trend.stage}`)}</span>
                                        )}
                                        <span className="font-display text-lg font-bold leading-tight tracking-[-0.03em] text-zinc-900">
                                            {trend.name}
                                        </span>
                                    </div>
                                    {trend.audio && (
                                        <p className="mt-1.5 text-xs text-zinc-600">
                                            {t('now_audio')}: {trend.audio}
                                        </p>
                                    )}
                                    {trend.hashtags && trend.hashtags.length > 0 && (
                                        <p className="mt-1 font-mono text-xs text-zinc-500">
                                            {trend.hashtags.join(' ')}
                                        </p>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>

            <p className="mt-8 text-xs text-zinc-500">
                {t('now_sources')}:{' '}
                {getTrendSources(shown).map((source, index) => (
                    <span key={source.id}>
                        {index > 0 && ' · '}
                        <a
                            href={source.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline hover:text-zinc-900"
                        >
                            {new URL(source.url).hostname.replace(/^www\./, '')}
                        </a>
                    </span>
                ))}
            </p>
        </section>
    )
}
