'use client'

import { useTranslations } from 'next-intl'
import { ChevronRight, Eye, TrendingUp, BarChart2 } from 'lucide-react'
import TrendScoreBadge from './TrendScoreBadge'
import type { FormatTrend } from '@/lib/trend-engine/types'

function formatNum(n: number): string {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
    if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`
    return String(n)
}

interface Props {
    trend: FormatTrend
    rank: number
    onGenerateIdeas: (trend: FormatTrend) => void
}

export default function FormatTrendCard({ trend, rank, onGenerateIdeas }: Props) {
    const tx = useTranslations('trend_ui.format_card')
    return (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
            {/* Header */}
            <div className="px-5 pt-5 pb-4">
                <div className="flex items-start gap-3 mb-3">
                    <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 text-white text-xs font-black flex items-center justify-center flex-shrink-0">
                        #{rank}
                    </span>
                    <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-bold text-slate-900 leading-snug mb-1">{trend.name}</h3>
                        <TrendScoreBadge score={trend.trendScore} status={trend.status} size="sm" />
                    </div>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">{trend.description}</p>
            </div>

            {/* Score bar */}
            <div className="px-5 pb-4">
                <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 mb-1">
                    <span>{tx('trend_strength')}</span>
                    <span className="text-slate-700">{trend.trendScore}/100</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                        className="h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-600 transition-all"
                        style={{ width: `${trend.trendScore}%` }}
                    />
                </div>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 divide-x divide-slate-100 border-t border-b border-slate-100">
                <div className="px-3 py-3 flex flex-col items-center">
                    <Eye className="w-3.5 h-3.5 text-slate-400 mb-1" />
                    <span className="text-xs font-bold text-slate-800">{formatNum(trend.totalViews)}</span>
                    <span className="text-[10px] text-slate-400">{tx('views')}</span>
                </div>
                <div className="px-3 py-3 flex flex-col items-center">
                    <BarChart2 className="w-3.5 h-3.5 text-slate-400 mb-1" />
                    <span className="text-xs font-bold text-slate-800">{trend.postCount}</span>
                    <span className="text-[10px] text-slate-400">{tx('posts')}</span>
                </div>
                <div className="px-3 py-3 flex flex-col items-center">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-500 mb-1" />
                    <span className="text-xs font-bold text-emerald-600">+{trend.growthRate}%</span>
                    <span className="text-[10px] text-slate-400">{tx('growth')}</span>
                </div>
            </div>

            {/* Example hooks */}
            {trend.exampleHooks.length > 0 && (
                <div className="p-4">
                    <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">{tx('example_hooks')}</p>
                    <ul className="space-y-1.5">
                        {trend.exampleHooks.slice(0, 2).map((h, i) => (
                            <li key={i} className="flex items-start gap-1.5 text-xs text-slate-600">
                                <span className="w-1 h-1 rounded-full bg-brand-400 mt-1.5 flex-shrink-0" />
                                &ldquo;{h.substring(0, 60)}{h.length > 60 ? '...' : ''}&rdquo;
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Why it works */}
            <div className="mx-4 mb-4 bg-emerald-50 border border-emerald-100 rounded-xl p-3">
                <p className="text-[10px] font-black uppercase tracking-wider text-emerald-600 mb-1">{tx('why_it_works')}</p>
                <p className="text-xs text-emerald-900 leading-relaxed line-clamp-3">{trend.whyItWorks}</p>
            </div>

            {/* Niches + CTA */}
            <div className="px-4 pb-4 flex items-center justify-between">
                <div className="flex flex-wrap gap-1">
                    {trend.niches.slice(0, 3).map(n => (
                        <span key={n} className="text-[10px] font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full capitalize">{n}</span>
                    ))}
                </div>
                <button
                    onClick={() => onGenerateIdeas(trend)}
                    className="flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-700 flex-shrink-0 transition-colors"
                >
                    {tx('generate_ideas')} <ChevronRight className="w-3.5 h-3.5" />
                </button>
            </div>
        </div>
    )
}
