'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Copy, Check, ChevronRight, Users, Eye, Zap } from 'lucide-react'
import TrendScoreBadge from './TrendScoreBadge'
import type { HookTrend } from '@/lib/trend-engine/types'

function formatNum(n: number): string {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
    if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`
    return String(n)
}

const PLATFORM_ICONS: Record<string, string> = {
    tiktok: '⬛',
    instagram: '📷',
    youtube: '▶️',
}

interface Props {
    trend: HookTrend
    onGenerateIdeas: (trend: HookTrend) => void
}

export default function HookTrendCard({ trend, onGenerateIdeas }: Props) {
    const tx = useTranslations('trend_ui.hook_card')
    const [copiedIdx, setCopiedIdx] = useState<number | null>(null)

    function copy(text: string, idx: number) {
        navigator.clipboard.writeText(text)
        setCopiedIdx(idx)
        setTimeout(() => setCopiedIdx(null), 1500)
    }

    return (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
            {/* Header */}
            <div className="px-5 pt-5 pb-4 border-b border-slate-50">
                <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-black uppercase tracking-wider text-slate-400 mb-1">{tx('hook_pattern')}</p>
                        <h3 className="text-sm font-bold text-slate-900 leading-snug">{trend.template}</h3>
                    </div>
                    <TrendScoreBadge score={trend.trendScore} status={trend.status} size="sm" />
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">{trend.description}</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 divide-x divide-slate-100 border-b border-slate-100">
                <div className="px-4 py-3 flex flex-col items-center">
                    <Eye className="w-3.5 h-3.5 text-slate-400 mb-1" />
                    <span className="text-sm font-bold text-slate-800">{formatNum(trend.totalViews)}</span>
                    <span className="text-[10px] text-slate-400">{tx('total_views')}</span>
                </div>
                <div className="px-4 py-3 flex flex-col items-center">
                    <Users className="w-3.5 h-3.5 text-slate-400 mb-1" />
                    <span className="text-sm font-bold text-slate-800">{trend.postCount}</span>
                    <span className="text-[10px] text-slate-400">{tx('posts')}</span>
                </div>
                <div className="px-4 py-3 flex flex-col items-center">
                    <Zap className="w-3.5 h-3.5 text-amber-400 mb-1" />
                    <span className="text-sm font-bold text-slate-800">{trend.avgEngagementRate}%</span>
                    <span className="text-[10px] text-slate-400">{tx('avg_er')}</span>
                </div>
            </div>

            {/* Hook examples — click to copy */}
            <div className="p-4 space-y-2">
                <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">{tx('examples_click_to_copy')}</p>
                {trend.examples.map((ex, i) => (
                    <button
                        key={i}
                        onClick={() => copy(ex, i)}
                        className="w-full flex items-start gap-2 text-left bg-slate-50 hover:bg-brand-50 border border-slate-100 hover:border-brand-200 rounded-xl px-3 py-2.5 transition-colors group"
                    >
                        <span className="flex-1 text-xs text-slate-700 group-hover:text-brand-800 leading-snug font-medium">
                            &ldquo;{ex}&rdquo;
                        </span>
                        {copiedIdx === i
                            ? <Check className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                            : <Copy className="w-3.5 h-3.5 text-slate-300 group-hover:text-brand-400 flex-shrink-0 mt-0.5" />}
                    </button>
                ))}
            </div>

            {/* Niches + platforms */}
            <div className="px-4 pb-4 flex flex-wrap gap-1.5">
                {trend.niches.slice(0, 4).map(n => (
                    <span key={n} className="text-[10px] font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full capitalize">{n}</span>
                ))}
                {trend.platforms.map(p => (
                    <span key={p} className="text-[10px] font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{PLATFORM_ICONS[p] ?? ''} {p}</span>
                ))}
            </div>

            {/* Growth + CTA */}
            <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                    {tx('growth_rate', { rate: trend.growthRate })}
                </span>
                <button
                    onClick={() => onGenerateIdeas(trend)}
                    className="flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-700 transition-colors"
                >
                    {tx('generate_ideas')} <ChevronRight className="w-3.5 h-3.5" />
                </button>
            </div>
        </div>
    )
}
