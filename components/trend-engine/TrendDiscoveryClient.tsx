'use client'

import { useState, useMemo } from 'react'
import { useTranslations } from 'next-intl'
import { TrendingUp, Zap, BarChart2, Hash, ChevronRight, Eye, Users, Lightbulb, ArrowUpRight } from 'lucide-react'
import TrendScoreBadge from './TrendScoreBadge'
import HookTrendCard from './HookTrendCard'
import FormatTrendCard from './FormatTrendCard'
import TopicCard from './TopicCard'
import TrendDetailModal from './TrendDetailModal'
import type { TrendReport, DetectedTrend, HookTrend, FormatTrend, TopicTrend } from '@/lib/trend-engine/types'

type AnyTrend = DetectedTrend | HookTrend | FormatTrend | TopicTrend
type Tab = 'overview' | 'hooks' | 'formats' | 'topics'

function formatNum(n: number): string {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
    if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`
    return String(n)
}

interface Props {
    report: TrendReport
}

export default function TrendDiscoveryClient({ report }: Props) {
    const t = useTranslations('trend_discovery')
    const [activeTab, setActiveTab] = useState<Tab>('overview')
    const [selectedTrend, setSelectedTrend] = useState<AnyTrend | null>(null)

    const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
        { id: 'overview', label: t('tab_overview'), icon: <TrendingUp className="w-4 h-4" /> },
        { id: 'hooks', label: t('tab_hooks'), icon: <Zap className="w-4 h-4" /> },
        { id: 'formats', label: t('tab_formats'), icon: <BarChart2 className="w-4 h-4" /> },
        { id: 'topics', label: t('tab_topics'), icon: <Hash className="w-4 h-4" /> },
    ]

    const totalViews = useMemo(
        () => report.topicTrends.reduce((s, tr) => s + tr.totalViews, 0),
        [report]
    )

    const topOverall = report.overallTrends.slice(0, 6)
    const topHooks = report.hookTrends.filter(h => h.postCount >= 2)
    const topFormats = report.formatTrends.filter(f => f.postCount >= 2)
    const topTopics = report.topicTrends.filter(tr => tr.postCount >= 2)

    return (
        <>
            {/* Stats Strip */}
            <section className="bg-slate-900 text-white py-8 px-4 sm:px-6">
                <div className="mx-auto max-w-6xl grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                    {[
                        { label: t('stat_trends_detected'), value: report.totalTrendsDetected.toString() },
                        { label: t('stat_strong_trends'), value: report.strongTrends.toString() },
                        { label: t('stat_emerging'), value: report.emergingTrends.toString() },
                        { label: t('stat_posts_analyzed'), value: report.totalPostsAnalyzed.toString() },
                    ].map(({ label, value }) => (
                        <div key={label}>
                            <p className="text-2xl font-black text-white">{value}</p>
                            <p className="text-xs text-slate-400 font-medium mt-0.5">{label}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Tab Bar */}
            <div className="bg-white border-b border-slate-100 sticky top-0 z-30 shadow-sm">
                <div className="mx-auto max-w-6xl px-4 sm:px-6">
                    <div className="flex gap-1 overflow-x-auto scrollbar-none py-2">
                        {TABS.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-colors ${activeTab === tab.id
                                    ? 'bg-brand-600 text-white shadow-sm'
                                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                                    }`}
                            >
                                {tab.icon}
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">

                {/* TAB: OVERVIEW — EMERGING TRENDS */}
                {activeTab === 'overview' && (
                    <div className="space-y-6">
                        {/* Quick stats row */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {[
                                {
                                    label: t('combined_views'),
                                    value: formatNum(totalViews),
                                    icon: <Eye className="w-5 h-5 text-blue-400" />,
                                    bg: 'bg-blue-50 border-blue-100',
                                },
                                {
                                    label: t('avg_engagement'),
                                    value: (() => {
                                        const strong = report.overallTrends.filter(tr => tr.status === 'strong')
                                        if (!strong.length) return '—'
                                        return `${(strong.reduce((s, tr) => s + tr.avgEngagementRate, 0) / strong.length).toFixed(1)}%`
                                    })(),
                                    icon: <Users className="w-5 h-5 text-emerald-400" />,
                                    bg: 'bg-emerald-50 border-emerald-100',
                                },
                                {
                                    label: t('fastest_growing'),
                                    value: (report.overallTrends.slice().sort((a, b) => b.growthRate - a.growthRate)[0]?.name.split(' ').slice(0, 3).join(' ') ?? '—') + '...',
                                    icon: <ArrowUpRight className="w-5 h-5 text-brand-400" />,
                                    bg: 'bg-brand-50 border-brand-100',
                                },
                            ].map(({ label, value, icon, bg }) => (
                                <div key={label} className={`flex items-center gap-3 p-4 rounded-2xl border ${bg}`}>
                                    {icon}
                                    <div>
                                        <p className="text-lg font-extrabold text-slate-900">{value}</p>
                                        <p className="text-xs text-slate-500">{label}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Overall trends grid */}
                        <div className="grid gap-4 lg:grid-cols-2">
                            {topOverall.map(trend => (
                                <div
                                    key={trend.id}
                                    className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden cursor-pointer group"
                                    onClick={() => setSelectedTrend(trend)}
                                >
                                    {/* Color band */}
                                    <div className={`h-1 w-full ${trend.status === 'strong' ? 'bg-gradient-to-r from-brand-400 to-brand-600' : trend.status === 'emerging' ? 'bg-gradient-to-r from-amber-400 to-amber-500' : 'bg-slate-200'}`} />

                                    <div className="p-5">
                                        <div className="flex items-start justify-between gap-3 mb-3">
                                            <div className="flex-1 min-w-0">
                                                <TrendScoreBadge score={trend.trendScore} status={trend.status} size="sm" />
                                                <h3 className="text-base font-bold text-slate-900 mt-2 leading-snug group-hover:text-brand-700 transition-colors">
                                                    {trend.name}
                                                </h3>
                                            </div>
                                            <div className="text-right flex-shrink-0">
                                                <p className="text-xs font-bold text-emerald-600">+{trend.growthRate}%</p>
                                                <p className="text-[10px] text-slate-400">{t('growth')}</p>
                                            </div>
                                        </div>

                                        <p className="text-xs text-slate-500 leading-relaxed line-clamp-2 mb-4">{trend.description}</p>

                                        {/* Actionable insight preview */}
                                        <div className="bg-brand-50 border border-brand-100 rounded-xl p-3 mb-4">
                                            <p className="text-[10px] font-black uppercase tracking-wider text-brand-600 flex items-center gap-1 mb-1">
                                                <Lightbulb className="w-3 h-3" /> {t('your_action')}
                                            </p>
                                            <p className="text-xs text-brand-800 leading-relaxed line-clamp-2">{trend.actionableInsight}</p>
                                        </div>

                                        {/* Stats + niches */}
                                        <div className="flex items-center gap-3 text-[11px] text-slate-500 mb-3">
                                            <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{formatNum(trend.totalViews)}</span>
                                            <span>{trend.postCount} posts</span>
                                            <span>{trend.avgEngagementRate}% ER</span>
                                        </div>

                                        <div className="flex items-center justify-between">
                                            <div className="flex flex-wrap gap-1">
                                                {trend.niches.slice(0, 3).map(n => (
                                                    <span key={n} className="text-[10px] font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full capitalize">{n}</span>
                                                ))}
                                            </div>
                                            <span className="flex items-center gap-1 text-xs font-bold text-brand-600">
                                                {t('details')} <ChevronRight className="w-3.5 h-3.5" />
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* TAB: TRENDING HOOKS */}
                {activeTab === 'hooks' && (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-extrabold text-slate-900">{t('hook_patterns_detected', { n: topHooks.length })}</h2>
                                <p className="text-sm text-slate-500">{t('click_to_copy')}</p>
                            </div>
                        </div>
                        {topHooks.length === 0 ? (
                            <div className="text-center py-20 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                                <p className="text-slate-500">{t('no_hook_trends')}</p>
                            </div>
                        ) : (
                            <div className="grid gap-4 sm:grid-cols-2">
                                {topHooks.map(trend => (
                                    <HookTrendCard
                                        key={trend.id}
                                        trend={trend}
                                        onGenerateIdeas={tr => setSelectedTrend(tr)}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* TAB: TRENDING FORMATS */}
                {activeTab === 'formats' && (
                    <div className="space-y-6">
                        <div>
                            <h2 className="text-lg font-extrabold text-slate-900">{t('format_trends_detected', { n: topFormats.length })}</h2>
                            <p className="text-sm text-slate-500">{t('format_ranked_by')}</p>
                        </div>
                        {topFormats.length === 0 ? (
                            <div className="text-center py-20 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                                <p className="text-slate-500">{t('no_format_trends')}</p>
                            </div>
                        ) : (
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {topFormats.map((trend, i) => (
                                    <FormatTrendCard
                                        key={trend.id}
                                        trend={trend}
                                        rank={i + 1}
                                        onGenerateIdeas={tr => setSelectedTrend(tr)}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* TAB: TRENDING TOPICS */}
                {activeTab === 'topics' && (
                    <div className="space-y-6">
                        <div>
                            <h2 className="text-lg font-extrabold text-slate-900">{t('topic_trends_detected', { n: topTopics.length })}</h2>
                            <p className="text-sm text-slate-500">{t('topics_growing')}</p>
                        </div>
                        {topTopics.length === 0 ? (
                            <div className="text-center py-20 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                                <p className="text-slate-500">{t('no_topic_trends')}</p>
                            </div>
                        ) : (
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {topTopics.map(trend => (
                                    <TopicCard
                                        key={trend.id}
                                        trend={trend}
                                        onGenerateIdeas={tr => setSelectedTrend(tr)}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Detail Modal */}
            {selectedTrend && (
                <TrendDetailModal
                    trend={selectedTrend}
                    onClose={() => setSelectedTrend(null)}
                />
            )}
        </>
    )
}
