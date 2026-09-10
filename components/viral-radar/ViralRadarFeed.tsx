'use client'

import { useState, useEffect, useCallback } from 'react'
import {
    Flame, TrendingUp, Eye, Heart, MessageCircle, Share2, Bookmark,
    ExternalLink, ChevronDown, Filter, Sparkles, Play, Clock,
    Zap, BarChart2, ArrowUpRight, X, Copy, Check, RefreshCw,
    Search, Wand2, FileText, Globe, Star, Loader2,
} from 'lucide-react'
import type { ScrapedVideo } from '@/lib/data/viral-library-db'

// ─── Helpers ─────────────────────────────────────────────────────────────────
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

// ─── Modal Adapt Hook with AI ────────────────────────────────────────────────
function AdaptHookModal({
    post,
    locale,
    onClose,
}: {
    post: ScrapedVideo
    locale: string
    onClose: () => void
}) {
    const es = locale === 'es'
    const [nicheInput, setNicheInput] = useState('')
    const [loading, setLoading] = useState(false)
    const [generatedHooks, setGeneratedHooks] = useState<string[]>([])
    const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

    const handleGenerate = async () => {
        if (!nicheInput.trim()) return
        setLoading(true)
        try {
            const promptText = es
                ? `Transforma este hook viral de Instagram/TikTok en 3 variaciones potentes para la temática: "${nicheInput}".
Hook viral original: "${post.hookText}" (Tipo de hook: ${post.hookType}).
Devuelve exactamente 3 variaciones de hook numeradas del 1 al 3 en español, breves y con alto impacto.`
                : `Adapt this viral hook into 3 high-impact variations tailored for: "${nicheInput}".
Original viral hook: "${post.hookText}" (Hook type: ${post.hookType}).
Return exactly 3 numbered hook variations (1 to 3), short and catchy.`

            const res = await fetch('/api/ai/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    tool: 'hook-generator',
                    prompt: promptText,
                    locale,
                }),
            })

            const data = await res.json()
            if (data.result) {
                // Parse bullet or numbered list
                const lines = data.result
                    .split('\n')
                    .map((l: string) => l.replace(/^\d+[\.\)]\s*/, '').replace(/^[-*]\s*/, '').trim())
                    .filter((l: string) => l.length > 5)
                    .slice(0, 3)

                setGeneratedHooks(lines.length > 0 ? lines : [data.result])
            }
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const copyGeneratedHook = (text: string, idx: number) => {
        navigator.clipboard.writeText(text)
        setCopiedIndex(idx)
        setTimeout(() => setCopiedIndex(null), 2000)
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 border border-slate-100">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-brand-100 flex items-center justify-center text-brand-600">
                            <Wand2 className="w-4 h-4" />
                        </div>
                        <h3 className="font-extrabold text-slate-900 text-lg">
                            {es ? 'Adaptar Hook con IA' : 'Adapt Hook with AI'}
                        </h3>
                    </div>
                    <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:bg-slate-100">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Original Hook reference */}
                <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-100 text-xs">
                    <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px] mb-1">
                        {es ? 'Hook Original' : 'Original Hook'}
                    </p>
                    <p className="font-bold text-slate-800">"{post.hookText}"</p>
                </div>

                {/* Input niche */}
                <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        {es ? '¿Para qué producto, servicio o nicho lo quieres?' : 'What product, service or niche is this for?'}
                    </label>
                    <input
                        type="text"
                        value={nicheInput}
                        onChange={e => setNicheInput(e.target.value)}
                        placeholder={es ? 'Ej: Curso de programación Python, Nutrición Keto...' : 'e.g. Python coding course, Eco-friendly fashion...'}
                        className="w-full text-xs sm:text-sm border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
                        onKeyDown={e => e.key === 'Enter' && handleGenerate()}
                    />
                </div>

                <button
                    onClick={handleGenerate}
                    disabled={loading || !nicheInput.trim()}
                    className="w-full flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 rounded-xl text-xs sm:text-sm transition-all disabled:opacity-50 shadow-md"
                >
                    {loading ? (
                        <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            {es ? 'Generando variaciones...' : 'Generating variations...'}
                        </>
                    ) : (
                        <>
                            <Sparkles className="w-4 h-4" />
                            {es ? 'Generar 3 Variaciones con IA' : 'Generate 3 AI Variations'}
                        </>
                    )}
                </button>

                {/* Results */}
                {generatedHooks.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-slate-100">
                        <p className="text-xs font-extrabold text-slate-900">
                            {es ? 'Variaciones Generadas:' : 'Generated Variations:'}
                        </p>
                        {generatedHooks.map((hook, idx) => (
                            <div key={idx} className="bg-brand-50/50 border border-brand-100 rounded-xl p-3 flex items-center justify-between gap-2">
                                <p className="text-xs font-semibold text-slate-800 flex-1 leading-snug">{hook}</p>
                                <button
                                    onClick={() => copyGeneratedHook(hook, idx)}
                                    className="shrink-0 p-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                                >
                                    {copiedIndex === idx ? (
                                        <Check className="w-3.5 h-3.5 text-green-500" />
                                    ) : (
                                        <Copy className="w-3.5 h-3.5 text-slate-600" />
                                    )}
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

// ─── Post card ────────────────────────────────────────────────────────────────
function PostCard({
    post,
    locale,
    isSaved,
    onToggleSave,
}: {
    post: ScrapedVideo
    locale: string
    isSaved: boolean
    onToggleSave: (id: string) => void
}) {
    const es = locale === 'es'
    const [expanded, setExpanded] = useState(false)
    const [copiedHook, setCopiedHook] = useState(false)
    const [copiedScript, setCopiedScript] = useState(false)
    const [showAdaptModal, setShowAdaptModal] = useState(false)

    const copyHook = () => {
        navigator.clipboard.writeText(post.hookText)
        setCopiedHook(true)
        setTimeout(() => setCopiedHook(false), 2000)
    }

    const copyScriptBlueprint = () => {
        const blueprint = `🎬 GUION VIRAL - ViralHighlight Blueprint

📍 HOOK (${post.hookType}):
"${post.hookText}"

📋 ESTRUCTURA DE CONTENIDO:
${post.contentStructure}

🚀 POR QUÉ FUNCIONÓ:
${post.whyItWorked}

💬 LLAMADA A LA ACCIÓN (CTA):
${post.callToAction}`

        navigator.clipboard.writeText(blueprint)
        setCopiedScript(true)
        setTimeout(() => setCopiedScript(false), 2000)
    }

    return (
        <>
            <article className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col relative">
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
                    {/* Virality score & Bookmark */}
                    <div className="absolute top-2 right-2 flex items-center gap-1.5">
                        <button
                            onClick={() => onToggleSave(post.id)}
                            className="bg-white/90 backdrop-blur rounded-full p-1 hover:bg-white transition-colors"
                            title={isSaved ? (es ? 'Quitar de favoritos' : 'Remove bookmark') : (es ? 'Guardar en favoritos' : 'Bookmark')}
                        >
                            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'text-amber-500 fill-amber-500' : 'text-slate-500'}`} />
                        </button>
                        <div className="bg-white/90 backdrop-blur rounded-full px-2 py-0.5 flex items-center gap-1">
                            <Flame className={`w-3 h-3 ${scoreColor(post.viralityScore)}`} />
                            <span className={`text-[11px] font-extrabold ${scoreColor(post.viralityScore)}`}>{post.viralityScore}</span>
                        </div>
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
                                title={es ? 'Copiar hook' : 'Copy hook'}
                            >
                                {copiedHook ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                            </button>
                        </div>
                        <div className="mt-2 flex items-center justify-between gap-2">
                            <span className={`inline-flex text-[10px] font-bold rounded-full px-2 py-0.5 ${hookColor(post.hookType)}`}>
                                {post.hookType}
                            </span>
                            <button
                                onClick={() => setShowAdaptModal(true)}
                                className="flex items-center gap-1 text-[10px] font-bold text-brand-600 hover:text-brand-700 bg-brand-50 px-2 py-0.5 rounded-full transition-colors"
                            >
                                <Wand2 className="w-3 h-3" />
                                {es ? 'Adaptar IA' : 'Adapt AI'}
                            </button>
                        </div>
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
                        <span className="text-xs text-slate-500">Engagement</span>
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
                                {es ? 'Por qué se viralizó' : 'Why it went viral'}
                            </span>
                            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                        </button>

                        {expanded && (
                            <div className="mt-2 space-y-2 text-xs text-slate-600 leading-relaxed">
                                <div className="rounded-lg bg-violet-50 p-2.5">
                                    <p className="font-semibold text-violet-700 mb-1">🎣 Hook</p>
                                    <p>{post.hookBreakdown}</p>
                                </div>
                                <div className="rounded-lg bg-blue-50 p-2.5">
                                    <p className="font-semibold text-blue-700 mb-1">📋 Estructura</p>
                                    <p className="whitespace-pre-line">{post.contentStructure}</p>
                                </div>
                                <div className="rounded-lg bg-green-50 p-2.5">
                                    <p className="font-semibold text-green-700 mb-1">🚀 Por qué funcionó</p>
                                    <p>{post.whyItWorked}</p>
                                </div>

                                {/* Script export button */}
                                <button
                                    onClick={copyScriptBlueprint}
                                    className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px] transition-colors"
                                >
                                    {copiedScript ? (
                                        <>
                                            <Check className="w-3.5 h-3.5 text-green-500" />
                                            {es ? '¡Guión copiado!' : 'Blueprint copied!'}
                                        </>
                                    ) : (
                                        <>
                                            <FileText className="w-3.5 h-3.5 text-slate-500" />
                                            {es ? 'Copiar plantilla de guión' : 'Copy script blueprint'}
                                        </>
                                    )}
                                </button>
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
                            {es ? 'Ver vídeo' : 'Watch'}
                        </a>
                        <span className="ml-auto flex items-center gap-1 text-[10px] text-slate-400">
                            <Clock className="w-3 h-3" />
                            {post.durationSeconds}s
                        </span>
                    </div>
                </div>
            </article>

            {showAdaptModal && (
                <AdaptHookModal
                    post={post}
                    locale={locale}
                    onClose={() => setShowAdaptModal(false)}
                />
            )}
        </>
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

    const [searchQuery, setSearchQuery] = useState('')
    const [platform, setPlatform] = useState('')
    const [niche, setNiche] = useState('')
    const [hookType, setHookType] = useState('')
    const [duration, setDuration] = useState('')
    const [langFilter, setLangFilter] = useState('')
    const [onlySaved, setOnlySaved] = useState(false)
    const [sort, setSort] = useState('viral')

    const [savedIds, setSavedIds] = useState<string[]>([])
    const [data, setData] = useState<FeedResponse | null>(null)
    const [loading, setLoading] = useState(true)

    // Load saved bookmarks from localStorage
    useEffect(() => {
        try {
            const local = localStorage.getItem('viral_radar_bookmarks')
            if (local) setSavedIds(JSON.parse(local))
        } catch (e) { console.error(e) }
    }, [])

    const toggleSave = (id: string) => {
        const next = savedIds.includes(id)
            ? savedIds.filter(x => x !== id)
            : [...savedIds, id]
        setSavedIds(next)
        try {
            localStorage.setItem('viral_radar_bookmarks', JSON.stringify(next))
        } catch (e) { console.error(e) }
    }

    const fetchFeed = useCallback(async () => {
        setLoading(true)
        const params = new URLSearchParams({ sort, limit: '24' })
        if (searchQuery) params.set('q', searchQuery)
        if (platform) params.set('platform', platform)
        if (niche) params.set('niche', niche)
        if (hookType) params.set('hookType', hookType)
        if (duration) params.set('duration', duration)
        if (langFilter) params.set('lang', langFilter)

        const res = await fetch(`/api/viral-radar/feed?${params}`)
        if (res.ok) setData(await res.json())
        setLoading(false)
    }, [searchQuery, platform, niche, hookType, duration, langFilter, sort])

    useEffect(() => {
        const timer = setTimeout(() => { fetchFeed() }, 200)
        return () => clearTimeout(timer)
    }, [fetchFeed])

    const clearFilters = () => {
        setSearchQuery('')
        setPlatform('')
        setNiche('')
        setHookType('')
        setDuration('')
        setLangFilter('')
        setOnlySaved(false)
    }
    const hasFilters = !!(searchQuery || platform || niche || hookType || duration || langFilter || onlySaved)

    const platforms = data?.meta.platforms ?? ['tiktok', 'instagram', 'youtube']
    const niches = data?.meta.niches ?? []
    const hookTypes = data?.meta.hookTypes ?? []

    // Displayed posts (filtered by saved bookmarks if active)
    const displayPosts = onlySaved
        ? (data?.posts ?? []).filter(p => savedIds.includes(p.id))
        : (data?.posts ?? [])

    return (
        <div className="space-y-6">
            {/* ── Stats bar ───────────────────────────────── */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                    { icon: <Flame className="w-4 h-4 text-red-500" />, label: es ? 'Posts virales' : 'Viral posts', val: data?.total ?? '—' },
                    { icon: <TrendingUp className="w-4 h-4 text-green-500" />, label: es ? 'Plataformas' : 'Platforms', val: 3 },
                    { icon: <Zap className="w-4 h-4 text-amber-500" />, label: es ? 'Nichos' : 'Niches', val: niches.length || '—' },
                    { icon: <Star className="w-4 h-4 text-amber-400" />, label: es ? 'Mis Favoritos' : 'Saved Bookmarks', val: savedIds.length },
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

            {/* ── Search Bar ──────────────────────────────── */}
            <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder={es ? 'Buscar por palabra clave, hook, nicho, creador...' : 'Search by keyword, hook, niche, creator...'}
                    className="w-full bg-white border border-slate-200 rounded-2xl pl-11 pr-10 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 shadow-xs"
                />
                {searchQuery && (
                    <button onClick={() => setSearchQuery('')} className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600">
                        <X className="w-4 h-4" />
                    </button>
                )}
            </div>

            {/* ── Filters Container ───────────────────────── */}
            <div className="bg-white rounded-2xl border border-slate-100 p-4 space-y-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                        <Filter className="w-4 h-4 text-brand-500" />
                        {es ? 'Filtros' : 'Filters'}
                    </div>
                    <div className="flex items-center gap-2">
                        {hasFilters && (
                            <button onClick={clearFilters} className="flex items-center gap-1 text-xs text-slate-400 hover:text-red-500 transition-colors">
                                <X className="w-3 h-3" /> {es ? 'Limpiar todo' : 'Clear all'}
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

                {/* Bookmarks toggle */}
                <div className="flex items-center gap-2 pt-1">
                    <FilterPill
                        label={es ? `⭐ Mis Favoritos (${savedIds.length})` : `⭐ Saved (${savedIds.length})`}
                        active={onlySaved}
                        onClick={() => setOnlySaved(!onlySaved)}
                    />
                </div>

                {/* Duration & Language */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                    <div>
                        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {es ? 'Duración del vídeo' : 'Video Duration'}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                            <FilterPill label={es ? 'Todas' : 'All'} active={!duration} onClick={() => setDuration('')} />
                            <FilterPill label="< 15s" active={duration === 'under15'} onClick={() => setDuration(duration === 'under15' ? '' : 'under15')} />
                            <FilterPill label="15s - 30s" active={duration === '15to30'} onClick={() => setDuration(duration === '15to30' ? '' : '15to30')} />
                            <FilterPill label="30s - 60s" active={duration === '30to60'} onClick={() => setDuration(duration === '30to60' ? '' : '30to60')} />
                            <FilterPill label="> 60s" active={duration === 'over60'} onClick={() => setDuration(duration === 'over60' ? '' : 'over60')} />
                        </div>
                    </div>

                    <div>
                        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                            <Globe className="w-3 h-3" /> {es ? 'Idioma del contenido' : 'Content Language'}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                            <FilterPill label={es ? 'Todos' : 'All'} active={!langFilter} onClick={() => setLangFilter('')} />
                            <FilterPill label="Español 🇪🇸" active={langFilter === 'es'} onClick={() => setLangFilter(langFilter === 'es' ? '' : 'es')} />
                            <FilterPill label="English 🇬🇧" active={langFilter === 'en'} onClick={() => setLangFilter(langFilter === 'en' ? '' : 'en')} />
                        </div>
                    </div>
                </div>

                {/* Platform */}
                <div>
                    <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest mb-1.5">
                        {es ? 'Plataforma' : 'Platform'}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                        <FilterPill label={es ? 'Todas' : 'All'} active={!platform} onClick={() => setPlatform('')} />
                        {platforms.map(p => (
                            <FilterPill key={p} label={platformLabel(p)} active={platform === p} onClick={() => setPlatform(platform === p ? '' : p)} />
                        ))}
                    </div>
                </div>

                {/* Niche */}
                <div>
                    <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest mb-1.5">
                        {es ? 'Nicho' : 'Niche'}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                        <FilterPill label={es ? 'Todos' : 'All'} active={!niche} onClick={() => setNiche('')} />
                        {niches.map(n => (
                            <FilterPill key={n} label={n} active={niche === n} onClick={() => setNiche(niche === n ? '' : n)} />
                        ))}
                    </div>
                </div>

                {/* Hook type */}
                <div>
                    <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest mb-1.5">
                        {es ? 'Tipo de hook' : 'Hook type'}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                        <FilterPill label={es ? 'Todos' : 'All'} active={!hookType} onClick={() => setHookType('')} />
                        {hookTypes.map(h => (
                            <FilterPill key={h} label={h} active={hookType === h} onClick={() => setHookType(hookType === h ? '' : h)} />
                        ))}
                    </div>
                </div>
            </div>

            {/* ── Results count + refresh ─────────────────── */}
            <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">
                    {loading ? (es ? 'Cargando...' : 'Loading...') : (
                        <>
                            <span className="font-bold text-slate-900">{displayPosts.length}</span>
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
            ) : displayPosts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
                        <Flame className="w-8 h-8 text-slate-300" />
                    </div>
                    <p className="text-slate-700 font-bold">{es ? 'Sin resultados' : 'No results'}</p>
                    <p className="text-sm text-slate-400 mt-1">{es ? 'Prueba con otros filtros o términos de búsqueda' : 'Try different filters or search terms'}</p>
                    <button onClick={clearFilters} className="mt-4 text-sm text-brand-600 hover:underline font-semibold">
                        {es ? 'Limpiar filtros' : 'Clear filters'}
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {displayPosts.map(post => (
                        <PostCard
                            key={post.id}
                            post={post}
                            locale={locale}
                            isSaved={savedIds.includes(post.id)}
                            onToggleSave={toggleSave}
                        />
                    ))}
                </div>
            )}
        </div>
    )
}
