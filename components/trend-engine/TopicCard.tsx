'use client'

import { useTranslations } from 'next-intl'
import { ChevronRight, TrendingUp, Hash, Eye } from 'lucide-react'
import TrendScoreBadge from './TrendScoreBadge'
import type { TopicTrend } from '@/lib/trend-engine/types'

function formatNum(n: number): string {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
    if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`
    return String(n)
}

interface Props {
    trend: TopicTrend
    onGenerateIdeas: (trend: TopicTrend) => void
}

export default function TopicCard({ trend, onGenerateIdeas }: Props) {
    const tx = useTranslations('trend_ui.topic_card')
    return (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
            {/* Header */}
            <div className="px-5 pt-5 pb-4 border-b border-slate-50">
                <div className="flex items-start justify-between gap-3 mb-2">
                    <h3 className="text-sm font-bold text-slate-900 leading-snug">{trend.topic}</h3>
                    <TrendScoreBadge score={trend.trendScore} status={trend.status} size="sm" />
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">{trend.description}</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 divide-x divide-slate-100 border-b border-slate-100">
                <div className="px-3 py-3 flex flex-col items-center">
                    <Eye className="w-3.5 h-3.5 text-slate-400 mb-1" />
                    <span className="text-xs font-bold text-slate-800">{formatNum(trend.totalViews)}</span>
                    <span className="text-[10px] text-slate-400">{tx('views')}</span>
                </div>
                <div className="px-3 py-3 flex flex-col items-center">
                    <span className="text-sm font-bold text-slate-800 mb-1">{trend.postCount}</span>
                    <span className="text-[10px] text-slate-400">{tx('posts')}</span>
                </div>
                <div className="px-3 py-3 flex flex-col items-center">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-500 mb-1" />
                    <span className="text-xs font-bold text-emerald-600">+{trend.growthRate}%</span>
                    <span className="text-[10px] text-slate-400">{tx('growth')}</span>
                </div>
            </div>

            {/* Hashtag cloud */}
            <div className="p-4">
                <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1 mb-2">
                    <Hash className="w-3 h-3" /> {tx('trending_tags')}
                </p>
                <div className="flex flex-wrap gap-1.5">
                    {trend.relatedHashtags.slice(0, 8).map(tag => (
                        <span key={tag} className="text-xs font-semibold text-brand-700 bg-brand-50 border border-brand-100 px-2 py-0.5 rounded-full">
                            #{tag}
                        </span>
                    ))}
                </div>
            </div>

            {/* ER + growth bar */}
            <div className="px-4 pb-4">
                <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 mb-1">
                    <span>{tx('avg_engagement_rate')}</span>
                    <span className="text-slate-700">{trend.avgEngagementRate}%</span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full"
                        style={{ width: `${Math.min((trend.avgEngagementRate / 50) * 100, 100)}%` }}
                    />
                </div>
            </div>

            {/* Footer */}
            <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                <div className="flex flex-wrap gap-1">
                    {trend.platforms.map(p => (
                        <span key={p} className="text-[10px] bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full capitalize font-medium">{p}</span>
                    ))}
                </div>
                <button
                    onClick={() => onGenerateIdeas(trend)}
                    className="flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-700 transition-colors flex-shrink-0"
                >
                    {tx('generate_ideas')} <ChevronRight className="w-3.5 h-3.5" />
                </button>
            </div>
        </div>
    )
}
