import { formatTimeAgo } from '@/lib/i18n/relative-time'
import { useLocale, useTranslations } from 'next-intl'
import { TrendingUp, Clock, Users } from 'lucide-react'
import type { EmergingTrend } from '@/lib/viral-radar/types'
import ViralScoreBadge from './ViralScoreBadge'

interface Props {
    trend: EmergingTrend
}

const platformIcons: Record<string, string> = {
    tiktok: '🎵',
    instagram: '📸',
    youtube: '▶️',
    twitter: '🐦',
}


export default function TrendCard({ trend }: Props) {
    const tx = useTranslations('viral_radar_ui.trend_card')
    const locale = useLocale()
    const scoreStatus = trend.avgViralScore >= 85 ? 'high_viral' : trend.avgViralScore >= 70 ? 'viral' : trend.avgViralScore >= 45 ? 'rising' : 'normal'

    return (
        <article className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-shadow">
            {/* Header */}
            <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        {trend.isActive && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                                {tx('active')}
                            </span>
                        )}
                        <span className="text-[10px] text-slate-400">{tx('last_seen', { time: formatTimeAgo(trend.lastSeenAt, locale, tx('just_now'), 2 * 60_000) })}</span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 leading-snug">{trend.name}</h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{trend.description}</p>
                </div>
                <ViralScoreBadge score={trend.avgViralScore} status={scoreStatus} size="sm" />
            </div>

            {/* Pattern Details */}
            <div className="space-y-2 mb-4">
                <div className="bg-brand-50 rounded-xl p-3">
                    <p className="text-[10px] font-bold text-brand-600 uppercase tracking-wide mb-1">{tx('common_hook')}</p>
                    <p className="text-xs text-brand-800 italic">{trend.commonHook}</p>
                </div>
                <div className="bg-slate-50 rounded-xl p-3">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">{tx('format')}</p>
                    <p className="text-xs text-slate-700">{trend.contentFormat}</p>
                </div>
            </div>

            {/* Stats Row */}
            <div className="flex items-center gap-4 text-xs text-slate-500 mb-4">
                <span className="flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5 text-brand-500" />
                    {tx.rich('viral_posts', { count: trend.postCount, b: chunks => <strong className="text-slate-700">{chunks}</strong> })}
                </span>
                <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    {tx('since', { time: formatTimeAgo(trend.firstDetectedAt, locale, tx('just_now'), 2 * 60_000) })}
                </span>
                <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    {trend.platforms.map(p => platformIcons[p] ?? '').join(' ')}
                </span>
            </div>

            {/* Niches */}
            <div className="flex flex-wrap gap-1">
                {trend.popularNiches.map(niche => (
                    <span key={niche} className="text-[10px] bg-accent-50 text-accent-700 font-medium px-2 py-0.5 rounded-full border border-accent-100">
                        {niche}
                    </span>
                ))}
            </div>
        </article>
    )
}
