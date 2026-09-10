'use client'

import { useState, useEffect, useCallback } from 'react'
import {
    Flame, TrendingUp, Eye, Heart, MessageCircle, Share2, Bookmark,
    ExternalLink, ChevronDown, Filter, Sparkles, Play, Clock,
    Zap, BarChart2, ArrowUpRight, X, Copy, Check, RefreshCw,
} from 'lucide-react'
import type { ScrapedVideo } from '@/lib/data/viral-library-db'

// ─── helpers ─────────────────────────────────────────────────────────────────
function formatNumber(n: number): string {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
    if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`
    return String(n)
}

function platformColor(p: string) {
    if (p === 'tiktok') return 'bg-black text-white'
    if (p === 'instagram') return 'bg-gradient-to-r from-purple-600 to-pink-500 text-white'
    return 'bg-red-600 text-white'
}

function platformLabel(p: string) {
    if (p === 'tiktok') return 'TikTok'
    if (p === 'instagram') return 'Instagram'
    return 'YouTube'
}

function hookColor(h: string) {
    const map: Record<string, string> = {
        curiosity: 'bg-violet-100 text-violet-700',
        'bold-claim': 'bg-orange-100 text-orange-700',
        story: 'bg-blue-100 text-blue-700',
        listicle: 'bg-teal-100 text-teal-700',
        negative: 'bg-red-100 text-red-700',
        emotional: 'bg-pink-100 text-pink-700',
        transformation: 'bg-green-100 text-green-700',
    }
    return map[h] ?? 'bg-slate-100 text-slate-600'
}

function scoreColor(s: number) {
    if (s >= 90) return 'text-red-500'
    if (s >= 75) return 'text-orange-500'
    return 'text-amber-500'
}

// ─── Post card ────────────────────────────────────────────────────────────────
function PostCard({ post, locale }: { post: ScrapedVideo; locale: string }) {
    const [expanded, setExpanded] = useState(false)
    const [copied, setCopied] = useState(false)

    const copyHook = () => {
        navigator.clipboard.writeText(post.hookText)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    return (
        <article className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col">
            {/* Thumbnail */}
            <div className="relative aspect-[9/16] max-h-48 sm:max-h-64 w-full overflow-hidden bg-slate-900">
                <img
                    src={post.thumbnail}
                    alt={post.hookText}
                    className="w-full h-full object-cover"
                />
                {/* Platform badge */}
                <span className={`absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold ${platformColor(post.platform)}`}>
                    {platformLabel(post.platform)}
                </span>
                {/* Virality score */}
                <div className="absolute top-2 right-2 bg-white/90 backdrop-blur rounded-full px-2 py-0.5 flex items-center gap-1">
                    <Flame className={`w-3 h-3 ${scoreColor(post.viralityScore)}`} />
                    <span className={`text-[11px] font-extrabold ${scoreColor(post.viralityScore)}`}>{post.viralityScore}</span>
                </div>
                {/* Play overlay */}
                <a
                    href={post.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 bg-black/40 transition-opacity"
                    aria-label="Watch video"
                >
                    <div className="bg-white/90 rounded-full p-3">
                        <Play className="w-5 h-5 text-slate-900 fill-slate-900" />
                    </div>
                </a>
            </div>

            {/* Body */}
            <div className="flex flex-col flex-1 p-4 gap-3">
                {/* Creator + niche */}
                <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">{post.creatorName}</p>
                        <p className="text-xs text-slate-400 truncate">{post.creatorUsername}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 capitalize">
                        {post.niche}
                    </span>
                </div>

                {/* Hook text */}
                <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                    <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-slate-800 leading-snug line-clamp-2 flex-1">{post.hookText}</p>
                        <button
                            onClick={copyHook}
                            className="shrink-0 p-1.5 rounded-lg hover:bg-slate-200 transition-colors"
                            title={locale === 'es' ? 'Copiar hook' : 'Copy hook'}
                        >
                            {copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                        </button>
                    </div>
                    <span className={`mt-2 inline-flex text-[10px] font-bold rounded-full px-2 py-0.5 ${hookColor(post.hookType)}`}>
                        {post.hookType}
                    </span>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-4 gap-1">
                    {[
                        { icon: <Eye className="w-3 h-3" />, val: formatNumber(post.views) },
                        { icon: <Heart className="w-3 h-3" />, val: formatNumber(post.likes) },
                        { icon: <MessageCircle className="w-3 h-3" />, val: formatNumber(post.comments) },
                        { icon: <Share2 className="w-3 h-3" />, val: formatNumber(post.shares) },
                    ].map((s, i) => (
                        <div key={i} className="flex flex-col items-center gap-0.5 rounded-lg bg-slate-50 py-1.5">
                            <span className="text-slate-400">{s.icon}</span>
                            <span className="text-[11px] font-bold text-slate-700">{s.val}</span>
                        </div>
                    ))}
                </div>

                {/* Engagement rate */}
                <div className="flex items-center gap-1.5">
                    <BarChart2 className="w-3.5 h-3.5 text-brand-500" />
                    <span className="text-xs text-slate-500">{locale === 'es' ? 'Engagement' : 'Engagement'}</span>
                    <span className="text-xs font-extrabold text-brand-600 ml-auto">{post.engagementRate.toFixed(1)}%</span>
                </div>

                {/* AI Insight (expandable) */}
                <div>
                    <button
                        onClick={() => setExpanded(!expanded)}
                        className="w-full flex items-center justify-between text-xs font-semibold text-brand-600 hover:text-brand-700 transition-colors"
                    >
                        <span className="flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5" />
                            {locale === 'es' ? 'Por qué se viralizó' : 'Why it went viral'}
                        </span>
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                    </button>

                    {expanded && (
                        <div className="mt-2 space-y-2 text-xs text-slate-600 leading-relaxed">
                            <div className="rounded-lg bg-violet-50 p-2.5">
                                <p className="font-semibold text-violet-700 mb-1">
                                    {locale === 'es' ? '🎣 Hook' : '🎣 Hook'}
                                </p>
                                <p>{post.hookBreakdown}</p>
                            </div>
                            <div className="rounded-lg bg-blue-50 p-2.5">
                                <p className="font-semibold text-blue-700 mb-1">
                                    {locale === 'es' ? '📋 Estructura' : '📋 Structure'}
                                </p>
                                <p className="whitespace-pre-line">{post.contentStructure}</p>
                            </div>
                            <div className="rounded-lg bg-green-50 p-2.5">
                                <p className="font-semibold text-green-700 mb-1">
                                    {locale === 'es' ? '🚀 Por qué funcionó' : '🚀 Why it worked'}
                                </p>
                                <p>{post.whyItWorked}</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer actions */}
                <div className="flex items-center gap-2 pt-1 border-t border-slate-100 mt-auto">
                    <a
                        href={post.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-xs text-slate-500 hover:text-brand-600 transition-colors font-medium"
                    >
                        <ExternalLink className="w-3 h-3" />
                        {locale === 'es' ? 'Ver vídeo' : 'Watch'}
                    </a>
                    <span className="ml-auto flex items-center gap-1 text-[10px] text-slate-400">
                        <Clock className="w-3 h-3" />
                        {post.durationSeconds}s
                    </span>
                </div>
            </div>
        </article>
    )
}

// ─── Filter pill ──────────────────────────────────────────────────────────────
function FilterPill({
    label, active, onClick,
}: { label: string; active: boolean; onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-all border ${active
                ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                : 'bg-white text-slate-600 border-slate-200 hover:border-brand-400 hover:text-brand-600'}`}
        >
            {label}
        </button>
    )
}

// ─── Main component ───────────────────────────────────────────────────────────
interface ViralRadarFeedProps {
    locale: string
}

interface FeedResponse {
    posts: ScrapedVideo[]
    total: number
    hasMore: boolean
    meta: { niches: string[]; platforms: string[]; hookTypes: string[] }
}

const SORT_OPTIONS = [
    { value: 'viral', labelEn: 'Most Viral', labelEs: 'Más viral' },
    { value: 'engagement', labelEn: 'Engagement', labelEs: 'Engagement' },
    { value: 'recent', labelEn: 'Most Recent', labelEs: 'Más reciente' },
]

export default function ViralRadarFeed({ locale }: ViralRadarFeedProps) {
    const es = locale === 'es'

    const [platform, setPlatform] = useState('')
    const [niche, setNiche] = useState('')
    const [hookType, setHookType] = useState('')
    const [sort, setSort] = useState('viral')

    const [data, setData] = useState<FeedResponse | null>(null)
    const [loading, setLoading] = useState(true)

    const fetchFeed = useCallback(async () => {
        setLoading(true)
        const params = new URLSearchParams({ sort, limit: '24' })
        if (platform) params.set('platform', platform)
        if (niche) params.set('niche', niche)
        if (hookType) params.set('hookType', hookType)

        const res = await fetch(`/api/viral-radar/feed?${params}`)
        if (res.ok) setData(await res.json())
        setLoading(false)
    }, [platform, niche, hookType, sort])

    useEffect(() => { fetchFeed() }, [fetchFeed])

    const clearFilters = () => { setPlatform(''); setNiche(''); setHookType('') }
    const hasFilters = !!(platform || niche || hookType)

    const platforms = data?.meta.platforms ?? ['tiktok', 'instagram', 'youtube']
    const niches = data?.meta.niches ?? []
    const hookTypes = data?.meta.hookTypes ?? []

    return (
        <div className="space-y-6">
            {/* ── Stats bar ───────────────────────────────── */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                    { icon: <Flame className="w-4 h-4 text-red-500" />, label: es ? 'Posts virales' : 'Viral posts', val: data?.total ?? '—' },
                    { icon: <TrendingUp className="w-4 h-4 text-green-500" />, label: es ? 'Plataformas' : 'Platforms', val: 3 },
                    { icon: <Zap className="w-4 h-4 text-amber-500" />, label: es ? 'Nichos' : 'Niches', val: niches.length || '—' },
                    { icon: <ArrowUpRight className="w-4 h-4 text-brand-500" />, label: es ? 'Tipos de hook' : 'Hook types', val: hookTypes.length || '—' },
                ].map((s) => (
                    <div key={s.label} className="bg-white rounded-xl border border-slate-100 p-3 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center shrink-0">{s.icon}</div>
                        <div>
                            <p className="text-lg font-extrabold text-slate-900 leading-none">{s.val}</p>
                            <p className="text-[11px] text-slate-400 mt-0.5">{s.label}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* ── Filters ─────────────────────────────────── */}
            <div className="bg-white rounded-2xl border border-slate-100 p-4 space-y-3">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                        <Filter className="w-4 h-4 text-brand-500" />
                        {es ? 'Filtros' : 'Filters'}
                    </div>
                    <div className="flex items-center gap-2">
                        {hasFilters && (
                            <button onClick={clearFilters} className="flex items-center gap-1 text-xs text-slate-400 hover:text-red-500 transition-colors">
                                <X className="w-3 h-3" /> {es ? 'Limpiar' : 'Clear'}
                            </button>
                        )}
                        <select
                            value={sort}
                            onChange={e => setSort(e.target.value)}
                            className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-400"
                        >
                            {SORT_OPTIONS.map(o => (
                                <option key={o.value} value={o.value}>{es ? o.labelEs : o.labelEn}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Platform */}
                <div>
                    <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest mb-2">
                        {es ? 'Plataforma' : 'Platform'}
                    </p>
                    <div className="flex flex-wrap gap-2">
                        <FilterPill label={es ? 'Todas' : 'All'} active={!platform} onClick={() => setPlatform('')} />
                        {platforms.map(p => (
                            <FilterPill key={p} label={platformLabel(p)} active={platform === p} onClick={() => setPlatform(p === platform ? '' : p)} />
                        ))}
                    </div>
                </div>

                {/* Niche */}
                <div>
                    <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest mb-2">
                        {es ? 'Nicho' : 'Niche'}
                    </p>
                    <div className="flex flex-wrap gap-2">
                        <FilterPill label={es ? 'Todos' : 'All'} active={!niche} onClick={() => setNiche('')} />
                        {niches.map(n => (
                            <FilterPill key={n} label={n} active={niche === n} onClick={() => setNiche(n === niche ? '' : n)} />
                        ))}
                    </div>
                </div>

                {/* Hook type */}
                <div>
                    <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest mb-2">
                        {es ? 'Tipo de hook' : 'Hook type'}
                    </p>
                    <div className="flex flex-wrap gap-2">
                        <FilterPill label={es ? 'Todos' : 'All'} active={!hookType} onClick={() => setHookType('')} />
                        {hookTypes.map(h => (
                            <FilterPill key={h} label={h} active={hookType === h} onClick={() => setHookType(h === hookType ? '' : h)} />
                        ))}
                    </div>
                </div>
            </div>

            {/* ── Results count + refresh ─────────────────── */}
            <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">
                    {loading ? (es ? 'Cargando...' : 'Loading...') : (
                        <>
                            <span className="font-bold text-slate-900">{data?.posts.length ?? 0}</span>
                            {es ? ` de ${data?.total ?? 0} vídeos virales` : ` of ${data?.total ?? 0} viral videos`}
                        </>
                    )}
                </p>
                <button
                    onClick={fetchFeed}
                    disabled={loading}
                    className="flex items-center gap-1.5 text-xs text-brand-600 hover:text-brand-700 font-semibold disabled:opacity-50 transition-colors"
                >
                    <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                    {es ? 'Actualizar' : 'Refresh'}
                </button>
            </div>

            {/* ── Grid ────────────────────────────────────── */}
            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {Array.from({ length: 8 }).map((_, i) => (
                        <div key={i} className="bg-white rounded-2xl border border-slate-100 overflow-hidden animate-pulse">
                            <div className="aspect-[9/16] max-h-48 bg-slate-100" />
                            <div className="p-4 space-y-2">
                                <div className="h-3 bg-slate-100 rounded w-2/3" />
                                <div className="h-3 bg-slate-100 rounded w-full" />
                                <div className="h-3 bg-slate-100 rounded w-1/2" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : data?.posts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
                        <Flame className="w-8 h-8 text-slate-300" />
                    </div>
                    <p className="text-slate-700 font-bold">{es ? 'Sin resultados' : 'No results'}</p>
                    <p className="text-sm text-slate-400 mt-1">{es ? 'Prueba con otros filtros' : 'Try different filters'}</p>
                    <button onClick={clearFilters} className="mt-4 text-sm text-brand-600 hover:underline font-semibold">
                        {es ? 'Limpiar filtros' : 'Clear filters'}
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {data?.posts.map(post => (
                        <PostCard key={post.id} post={post} locale={locale} />
                    ))}
                </div>
            )}
        </div>
    )
}
