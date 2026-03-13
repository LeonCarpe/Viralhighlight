'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Search, TrendingUp, Users, Zap, ChevronDown, ChevronUp, Loader2, Plus, Check } from 'lucide-react'

interface CreatorCard {
    creatorUsername: string
    creatorName: string
    platform: string
    niche: string
    avgViralityScore: number
    topHookType: string
    topHook: string
    postCount: number
    avgEngagementRate: number
    totalViews: number
}

interface NicheInsight {
    summary: string
    topHookTypes: string[]
    bestFormats: string[]
    keyInsight: string
    actionPlan: string[]
}

const NICHE_SUGGESTIONS = [
    'fitness', 'finance', 'cooking', 'travel', 'tech', 'beauty',
    'motivation', 'business', 'gaming', 'education', 'health', 'fashion',
]

function formatNum(n: number): string {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
    if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`
    return String(n)
}

function PlatformBadge({ platform }: { platform: string }) {
    const colors: Record<string, string> = {
        tiktok: 'bg-black text-white',
        instagram: 'bg-gradient-to-r from-purple-500 to-pink-500 text-white',
        youtube: 'bg-red-600 text-white',
        twitter: 'bg-sky-500 text-white',
    }
    return (
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${colors[platform] ?? 'bg-slate-100 text-slate-600'}`}>
            {platform}
        </span>
    )
}

export default function NicheDiscovery() {
    const t = useTranslations('viral_radar')
    const [query, setQuery] = useState('')
    const [loading, setLoading] = useState(false)
    const [creators, setCreators] = useState<CreatorCard[]>([])
    const [searched, setSearched] = useState(false)
    const [insight, setInsight] = useState<NicheInsight | null>(null)
    const [insightLoading, setInsightLoading] = useState(false)
    const [insightOpen, setInsightOpen] = useState(false)
    const [trackedHandles, setTrackedHandles] = useState<Set<string>>(new Set())
    const [trackingId, setTrackingId] = useState<string | null>(null)

    async function search(niche: string) {
        if (!niche.trim()) return
        setLoading(true)
        setSearched(true)
        setInsight(null)
        setInsightOpen(false)
        try {
            const res = await fetch(`/api/viral-radar/discover?niche=${encodeURIComponent(niche)}&limit=12`)
            const data = await res.json()
            setCreators(data.creators ?? [])
        } catch {
            setCreators([])
        } finally {
            setLoading(false)
        }
    }

    async function loadInsight() {
        if (insight) { setInsightOpen(o => !o); return }
        setInsightLoading(true)
        setInsightOpen(true)
        try {
            const res = await fetch('/api/viral-radar/discover/insight', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ niche: query }),
            })
            const data = await res.json()
            if (data.error) { setInsightOpen(false); return }
            setInsight(data.insight)
        } catch {
            setInsightOpen(false)
        } finally {
            setInsightLoading(false)
        }
    }

    async function trackCreator(creator: CreatorCard) {
        const key = `${creator.platform}:${creator.creatorUsername}`
        if (trackedHandles.has(key)) return
        setTrackingId(key)
        try {
            const res = await fetch('/api/viral-radar/accounts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ platform: creator.platform, handle: creator.creatorUsername }),
            })
            if (res.ok || res.status === 409) {
                setTrackedHandles(prev => new Set(Array.from(prev).concat(key)))
            }
        } catch { /* ignore */ } finally {
            setTrackingId(null)
        }
    }

    return (
        <div className="space-y-6">
            {/* Search bar */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <h2 className="text-lg font-bold text-slate-900 mb-1">{t('discover_title')}</h2>
                <p className="text-sm text-slate-500 mb-4">{t('discover_subtitle')}</p>

                <div className="flex gap-3">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            value={query}
                            onChange={e => setQuery(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && search(query)}
                            placeholder={t('discover_placeholder')}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                        />
                    </div>
                    <button
                        onClick={() => search(query)}
                        disabled={loading || !query.trim()}
                        className="px-5 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-bold hover:bg-brand-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                    >
                        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                        {t('discover_search_btn')}
                    </button>
                </div>

                {/* Suggestions */}
                <div className="flex flex-wrap gap-2 mt-3">
                    {NICHE_SUGGESTIONS.map(n => (
                        <button
                            key={n}
                            onClick={() => { setQuery(n); search(n) }}
                            className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-600 hover:bg-brand-100 hover:text-brand-700 transition-colors capitalize"
                        >
                            {n}
                        </button>
                    ))}
                </div>
            </div>

            {/* Results */}
            {searched && (
                <div>
                    {loading ? (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {[1, 2, 3, 4, 5, 6].map(i => (
                                <div key={i} className="h-40 bg-white rounded-2xl border border-slate-200 animate-pulse" />
                            ))}
                        </div>
                    ) : creators.length === 0 ? (
                        <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-200">
                            <p className="text-slate-500 font-medium">{t('discover_no_results')}</p>
                            <p className="text-sm text-slate-400 mt-1">{t('discover_try_another')}</p>
                        </div>
                    ) : (
                        <>
                            <div className="flex items-center justify-between mb-4">
                                <p className="text-sm font-bold text-slate-700">
                                    {t('discover_found', { n: creators.length, niche: query })}
                                </p>
                                <button
                                    onClick={loadInsight}
                                    disabled={insightLoading}
                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 text-xs font-bold hover:bg-amber-100 transition-colors disabled:opacity-50"
                                >
                                    {insightLoading ? (
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    ) : (
                                        <Zap className="w-3.5 h-3.5" />
                                    )}
                                    {t('discover_ai_report')}
                                    {insight && (insightOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />)}
                                </button>
                            </div>

                            {/* AI Insight Panel */}
                            {insightOpen && insight && (
                                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 mb-5">
                                    <div className="flex items-center gap-2 mb-3">
                                        <Zap className="w-4 h-4 text-amber-600" />
                                        <h3 className="text-sm font-black text-amber-900 uppercase tracking-wide">{t('insight_title')}</h3>
                                    </div>
                                    <p className="text-sm text-amber-800 leading-relaxed mb-4">{insight.summary}</p>
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-[11px] font-black uppercase text-amber-700 mb-2">{t('insight_top_hooks')}</p>
                                            <div className="flex flex-wrap gap-1.5">
                                                {insight.topHookTypes.map(h => (
                                                    <span key={h} className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-medium">{h}</span>
                                                ))}
                                            </div>
                                        </div>
                                        <div>
                                            <p className="text-[11px] font-black uppercase text-amber-700 mb-2">{t('insight_best_formats')}</p>
                                            <div className="flex flex-wrap gap-1.5">
                                                {insight.bestFormats.map(f => (
                                                    <span key={f} className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-medium">{f}</span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="mt-4 p-3 bg-white/60 rounded-xl border border-amber-100">
                                        <p className="text-[11px] font-black uppercase text-amber-700 mb-1">{t('insight_key_insight')}</p>
                                        <p className="text-sm text-amber-900">{insight.keyInsight}</p>
                                    </div>
                                    <div className="mt-3">
                                        <p className="text-[11px] font-black uppercase text-amber-700 mb-2">{t('insight_action_plan')}</p>
                                        <ul className="space-y-1">
                                            {insight.actionPlan.map((action, i) => (
                                                <li key={i} className="text-sm text-amber-800 flex items-start gap-2">
                                                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-amber-200 text-amber-800 text-[10px] font-black flex items-center justify-center mt-0.5">{i + 1}</span>
                                                    {action}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            )}

                            {/* Creator Grid */}
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {creators.map(creator => {
                                    const key = `${creator.platform}:${creator.creatorUsername}`
                                    const tracked = trackedHandles.has(key)
                                    const trackingThis = trackingId === key
                                    return (
                                        <div key={key} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col gap-3">
                                            <div className="flex items-start justify-between">
                                                <div>
                                                    <PlatformBadge platform={creator.platform} />
                                                    <p className="text-sm font-bold text-slate-900 mt-1.5">@{creator.creatorUsername}</p>
                                                    {creator.creatorName !== creator.creatorUsername && (
                                                        <p className="text-xs text-slate-500">{creator.creatorName}</p>
                                                    )}
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-lg font-black text-brand-600">{creator.avgViralityScore}</p>
                                                    <p className="text-[10px] text-slate-400 font-medium">{t('virality_score')}</p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3 text-[11px] text-slate-500">
                                                <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3" />{creator.avgEngagementRate.toFixed(1)}% ER</span>
                                                <span className="flex items-center gap-1"><Users className="w-3 h-3" />{formatNum(creator.totalViews)} views</span>
                                                <span>{creator.postCount} posts</span>
                                            </div>

                                            <div className="bg-slate-50 rounded-xl p-3">
                                                <p className="text-[10px] font-black uppercase text-slate-400 mb-1">{t('top_hook')}</p>
                                                <p className="text-xs text-slate-700 leading-relaxed line-clamp-2">"{creator.topHook}"</p>
                                            </div>

                                            <button
                                                onClick={() => trackCreator(creator)}
                                                disabled={tracked || trackingThis}
                                                className={`w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors ${tracked
                                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                                                    : 'bg-brand-600 text-white hover:bg-brand-700'
                                                    }`}
                                            >
                                                {trackingThis ? (
                                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                ) : tracked ? (
                                                    <><Check className="w-3.5 h-3.5" />{t('tracked')}</>
                                                ) : (
                                                    <><Plus className="w-3.5 h-3.5" />{t('track_account')}</>
                                                )}
                                            </button>
                                        </div>
                                    )
                                })}
                            </div>
                        </>
                    )}
                </div>
            )}
        </div>
    )
}
