'use client'

import { useTranslations } from 'next-intl'
import { useState, useMemo, useCallback, useEffect } from 'react'
import { Search, SlidersHorizontal, TrendingUp, Clock, BarChart2, Zap, X, Flame, ChevronRight, BookmarkCheck } from 'lucide-react'
import { viralLibraryDB, type ScrapedVideo, type ContentCategory, type HookType } from '@/lib/data/viral-library-db'
import LibraryCard from './LibraryCard'
import PostDetailModal from './PostDetailModal'

const PLATFORMS = ['all', 'tiktok', 'instagram', 'youtube'] as const
const CATEGORIES: (ContentCategory | 'all')[] = ['all', 'education', 'motivation', 'storytelling', 'tutorial', 'entertainment']
const HOOK_TYPES: (HookType | 'all')[] = ['all', 'curiosity', 'negative', 'story', 'listicle', 'bold-claim', 'emotional', 'transformation']
const SORT_OPTIONS = [
    { value: 'viral_score', labelKey: 'sort_viral_score' },
    { value: 'views', labelKey: 'sort_most_views' },
    { value: 'recent', labelKey: 'sort_most_recent' },
    { value: 'engagement', labelKey: 'sort_engagement_rate' },
]

const SAVED_KEY = 'vhl_saved_posts'

function loadSaved(): Set<string> {
    if (typeof window === 'undefined') return new Set()
    try {
        const raw = localStorage.getItem(SAVED_KEY)
        return new Set(raw ? JSON.parse(raw) : [])
    } catch {
        return new Set()
    }
}

function formatNum(n: number): string {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
    if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`
    return String(n)
}

// Compute trending formats
function getTrendingFormats() {
    const counts: Record<string, { count: number; totalScore: number; totalViews: number; examples: string[] }> = {}
    viralLibraryDB.forEach(v => {
        if (!counts[v.format]) counts[v.format] = { count: 0, totalScore: 0, totalViews: 0, examples: [] }
        counts[v.format].count++
        counts[v.format].totalScore += v.viralityScore
        counts[v.format].totalViews += v.views
        if (counts[v.format].examples.length < 2) counts[v.format].examples.push(v.hookText.substring(0, 50))
    })
    return Object.entries(counts)
        .map(([format, d]) => ({
            format,
            count: d.count,
            avgScore: Math.round(d.totalScore / d.count),
            totalViews: d.totalViews,
            examples: d.examples,
        }))
        .sort((a, b) => b.avgScore - a.avgScore)
        .slice(0, 6)
}

// Top unique hooks sorted by viral score
function getTopHooks() {
    return [...viralLibraryDB]
        .sort((a, b) => b.viralityScore - a.viralityScore)
        .slice(0, 8)
        .map(v => ({ hookText: v.hookText, hookType: v.hookType, score: v.viralityScore, niche: v.niche, id: v.id }))
}

export default function ViralLibraryClient() {
    const tx = useTranslations('viral_library.client')
    const [search, setSearch] = useState('')
    const [platform, setPlatform] = useState<(typeof PLATFORMS)[number]>('all')
    const [category, setCategory] = useState<ContentCategory | 'all'>('all')
    const [hookType, setHookType] = useState<HookType | 'all'>('all')
    const [niche, setNiche] = useState('all')
    const [sort, setSort] = useState('viral_score')
    const [showFilters, setShowFilters] = useState(false)
    const [selectedPost, setSelectedPost] = useState<ScrapedVideo | null>(null)
    const [savedIds, setSavedIds] = useState<Set<string>>(new Set())
    const [showSavedOnly, setShowSavedOnly] = useState(false)
    const [copied, setCopied] = useState<string | null>(null)

    useEffect(() => { setSavedIds(loadSaved()) }, [])

    const niches = useMemo(() => ['all', ...Array.from(new Set(viralLibraryDB.map(v => v.niche))).sort()], [])
    const trendingFormats = useMemo(() => getTrendingFormats(), [])
    const topHooks = useMemo(() => getTopHooks(), [])

    const filtered = useMemo(() => {
        const q = search.toLowerCase()
        return viralLibraryDB
            .filter(v => {
                if (platform !== 'all' && v.platform !== platform) return false
                if (category !== 'all' && v.contentCategory !== category) return false
                if (hookType !== 'all' && v.hookType !== hookType) return false
                if (niche !== 'all' && v.niche !== niche) return false
                if (showSavedOnly && !savedIds.has(v.id)) return false
                if (q) {
                    const hay = `${v.hookText} ${v.caption} ${v.niche} ${v.creatorUsername} ${v.patternTags.join(' ')}`.toLowerCase()
                    if (!hay.includes(q)) return false
                }
                return true
            })
            .sort((a, b) => {
                if (sort === 'views') return b.views - a.views
                if (sort === 'recent') return new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime()
                if (sort === 'engagement') return b.engagementRate - a.engagementRate
                return b.viralityScore - a.viralityScore
            })
    }, [search, platform, category, hookType, niche, sort, showSavedOnly, savedIds])

    const topViral = useMemo(() => [...viralLibraryDB].sort((a, b) => b.viralityScore - a.viralityScore).slice(0, 6), [])
    const recentlyDetected = useMemo(() => [...viralLibraryDB].sort((a, b) => new Date(b.detectedAt).getTime() - new Date(a.detectedAt).getTime()).slice(0, 4), [])

    const toggleSave = useCallback((post: ScrapedVideo) => {
        setSavedIds(prev => {
            const next = new Set(prev)
            if (next.has(post.id)) next.delete(post.id)
            else next.add(post.id)
            localStorage.setItem(SAVED_KEY, JSON.stringify(Array.from(next)))
            return next
        })
    }, [])

    const hasActiveFilters = platform !== 'all' || category !== 'all' || hookType !== 'all' || niche !== 'all' || search !== ''

    function clearFilters() {
        setPlatform('all'); setCategory('all'); setHookType('all'); setNiche('all'); setSearch('')
    }

    function copyHook(text: string, id: string) {
        navigator.clipboard.writeText(text)
        setCopied(id)
        setTimeout(() => setCopied(null), 1500)
    }

    const totalViews = viralLibraryDB.reduce((s, v) => s + v.views, 0)

    return (
        <>
            {/* Stats Strip */}
            <section className="bg-slate-900 text-white py-8 px-4 sm:px-6">
                <div className="mx-auto max-w-6xl grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                    {[
                        { label: tx('viral_posts'), value: viralLibraryDB.length.toString() },
                        { label: tx('total_views'), value: formatNum(totalViews) },
                        { label: tx('platforms'), value: '3' },
                        { label: tx('niches_covered'), value: String(new Set(viralLibraryDB.map(v => v.niche)).size) },
                    ].map(({ label, value }) => (
                        <div key={label}>
                            <p className="text-2xl font-black text-white">{value}</p>
                            <p className="text-xs text-slate-400 font-medium mt-0.5">{label}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Search + Filter Bar */}
            <section className="bg-white border-b border-slate-100 sticky top-0 z-30 shadow-sm">
                <div className="mx-auto max-w-6xl px-4 sm:px-6 py-3">
                    <div className="flex gap-2 items-center">
                        <div className="relative flex-1">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                placeholder={tx('search_hooks_niches_formats')}
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 focus:bg-white"
                            />
                            {search && (
                                <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                                    <X className="w-4 h-4" />
                                </button>
                            )}
                        </div>

                        <select
                            value={sort}
                            onChange={e => setSort(e.target.value)}
                            className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-400 appearance-none pr-8"
                        >
                            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{tx(o.labelKey)}</option>)}
                        </select>

                        <button
                            onClick={() => setShowFilters(f => !f)}
                            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-bold border transition-colors ${showFilters || hasActiveFilters ? 'bg-brand-600 text-white border-brand-600' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}`}
                        >
                            <SlidersHorizontal className="w-4 h-4" />
                            <span className="hidden sm:inline">{tx('filters')}</span>
                            {hasActiveFilters && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </button>

                        <button
                            onClick={() => setShowSavedOnly(s => !s)}
                            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-bold border transition-colors ${showSavedOnly ? 'bg-brand-600 text-white border-brand-600' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}`}
                            title={tx('show_saved_only')}
                        >
                            <BookmarkCheck className="w-4 h-4" />
                            {savedIds.size > 0 && <span className="text-xs">{savedIds.size}</span>}
                        </button>
                    </div>

                    {/* Expanded filters */}
                    {showFilters && (
                        <div className="mt-3 flex flex-wrap gap-2 pt-3 border-t border-slate-100">
                            {/* Platform */}
                            <div className="flex gap-1 flex-wrap">
                                {PLATFORMS.map(p => (
                                    <button
                                        key={p}
                                        onClick={() => setPlatform(p)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors capitalize ${platform === p ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                                    >
                                        {p}
                                    </button>
                                ))}
                            </div>

                            <div className="w-px bg-slate-200 self-stretch hidden sm:block" />

                            {/* Category */}
                            <div className="flex gap-1 flex-wrap">
                                {CATEGORIES.map(c => (
                                    <button
                                        key={c}
                                        onClick={() => setCategory(c)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors capitalize ${category === c ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                                    >
                                        {c}
                                    </button>
                                ))}
                            </div>

                            <div className="w-full border-t border-slate-100 pt-2 flex flex-wrap gap-2">
                                {/* Hook type */}
                                <div className="flex gap-1 flex-wrap">
                                    {HOOK_TYPES.map(h => (
                                        <button
                                            key={h}
                                            onClick={() => setHookType(h)}
                                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors capitalize ${hookType === h ? 'bg-purple-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                                        >
                                            {h}
                                        </button>
                                    ))}
                                </div>

                                {/* Niche */}
                                <select
                                    value={niche}
                                    onChange={e => setNiche(e.target.value)}
                                    className="px-3 py-1.5 bg-slate-100 border-0 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-400 capitalize"
                                >
                                    {niches.map(n => <option key={n} value={n} className="capitalize">{n}</option>)}
                                </select>

                                {hasActiveFilters && (
                                    <button onClick={clearFilters} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 transition-colors">
                                        <X className="w-3 h-3" /> {tx('clear_filters')}
                                    </button>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </section>

            <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-16">

                {/* Section: Trending Viral Posts */}
                {!hasActiveFilters && !showSavedOnly && (
                    <section>
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <Flame className="w-5 h-5 text-orange-500" />
                                    <h2 className="text-xl font-extrabold text-slate-900">{tx('trending_viral_posts')}</h2>
                                </div>
                                <p className="text-sm text-slate-500">{tx('highest_viral_score_in_the_database')}</p>
                            </div>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {topViral.map(post => (
                                <LibraryCard
                                    key={post.id}
                                    post={post}
                                    saved={savedIds.has(post.id)}
                                    onSave={toggleSave}
                                    onClick={setSelectedPost}
                                />
                            ))}
                        </div>
                    </section>
                )}

                {/* Section: Recently Detected */}
                {!hasActiveFilters && !showSavedOnly && (
                    <section>
                        <div className="flex items-center gap-2 mb-1">
                            <Clock className="w-5 h-5 text-blue-500" />
                            <h2 className="text-xl font-extrabold text-slate-900">{tx('recently_detected')}</h2>
                        </div>
                        <p className="text-sm text-slate-500 mb-6">{tx('latest_viral_posts_added_to_the')}</p>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {recentlyDetected.map(post => (
                                <LibraryCard
                                    key={post.id}
                                    post={post}
                                    saved={savedIds.has(post.id)}
                                    onSave={toggleSave}
                                    onClick={setSelectedPost}
                                />
                            ))}
                        </div>
                    </section>
                )}

                {/* Section: Trending Formats */}
                {!hasActiveFilters && !showSavedOnly && (
                    <section>
                        <div className="flex items-center gap-2 mb-1">
                            <BarChart2 className="w-5 h-5 text-emerald-500" />
                            <h2 className="text-xl font-extrabold text-slate-900">{tx('trending_formats')}</h2>
                        </div>
                        <p className="text-sm text-slate-500 mb-6">{tx('content_formats_ranked_by_average_viral')}</p>
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {trendingFormats.map(({ format, count, avgScore, totalViews }) => (
                                <div key={format} className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm hover:shadow-md transition-shadow">
                                    <div className="flex items-start justify-between mb-3">
                                        <p className="text-sm font-bold text-slate-900 leading-snug flex-1 pr-2">{format}</p>
                                        <span className="flex-shrink-0 flex items-center gap-1 bg-amber-50 text-amber-700 px-2 py-0.5 rounded-lg text-xs font-black border border-amber-100">
                                            <Flame className="w-3 h-3" />{avgScore}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-3 text-xs text-slate-500">
                                        <span><span className="font-bold text-slate-700">{count}</span> posts</span>
                                        <span>{tx.rich('total_views_rich', { views: formatNum(totalViews), b: chunks => <span className="font-bold text-slate-700">{chunks}</span> })}</span>
                                    </div>
                                    <div className="mt-3 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                        <div className="h-full bg-gradient-to-r from-brand-400 to-brand-600 rounded-full" style={{ width: `${avgScore}%` }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Section: Trending Hooks */}
                {!hasActiveFilters && !showSavedOnly && (
                    <section>
                        <div className="flex items-center gap-2 mb-1">
                            <Zap className="w-5 h-5 text-purple-500" />
                            <h2 className="text-xl font-extrabold text-slate-900">{tx('trending_hooks')}</h2>
                        </div>
                        <p className="text-sm text-slate-500 mb-6">{tx('top_performing_hooks_click_to_copy')}</p>
                        <div className="grid gap-2 sm:grid-cols-2">
                            {topHooks.map(({ hookText, hookType: ht, score, niche: n, id }) => (
                                <button
                                    key={id}
                                    onClick={() => copyHook(hookText, id)}
                                    className="flex items-start gap-3 bg-white rounded-xl border border-slate-100 p-3.5 shadow-sm hover:border-brand-200 hover:shadow-md transition-all text-left group"
                                >
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm text-slate-900 font-semibold leading-snug mb-1.5 group-hover:text-brand-700 transition-colors">
                                            &ldquo;{hookText}&rdquo;
                                        </p>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] font-bold bg-purple-50 text-purple-700 px-2 py-0.5 rounded-full border border-purple-100 capitalize">{ht}</span>
                                            <span className="text-[10px] text-slate-400 capitalize">{n}</span>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end gap-1 flex-shrink-0">
                                        <span className="flex items-center gap-0.5 text-[10px] font-black text-amber-600">
                                            <Flame className="w-2.5 h-2.5" />{score}
                                        </span>
                                        {copied === id ? (
                                            <span className="text-[10px] text-emerald-600 font-bold">{tx('copied')}</span>
                                        ) : (
                                            <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-brand-400 transition-colors" />
                                        )}
                                    </div>
                                </button>
                            ))}
                        </div>
                    </section>
                )}

                {/* Full Library / Search Results */}
                <section>
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <TrendingUp className="w-5 h-5 text-brand-500" />
                                <h2 className="text-xl font-extrabold text-slate-900">
                                    {showSavedOnly ? tx('saved_posts') : hasActiveFilters ? tx('search_results') : tx('full_library')}
                                </h2>
                            </div>
                            <p className="text-sm text-slate-500">{filtered.length} posts</p>
                        </div>
                    </div>

                    {filtered.length === 0 ? (
                        <div className="text-center py-20 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                            <Search className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                            <p className="text-lg font-bold text-slate-900">{tx('no_posts_found')}</p>
                            <p className="text-slate-500 mt-1 text-sm">{tx('try_adjusting_your_filters_or_search')}</p>
                            {hasActiveFilters && (
                                <button onClick={clearFilters} className="mt-4 px-4 py-2 bg-brand-600 text-white rounded-xl text-sm font-bold hover:bg-brand-700 transition-colors">
                                    {tx('clear_filters')}
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {filtered.map(post => (
                                <LibraryCard
                                    key={post.id}
                                    post={post}
                                    saved={savedIds.has(post.id)}
                                    onSave={toggleSave}
                                    onClick={setSelectedPost}
                                />
                            ))}
                        </div>
                    )}
                </section>
            </div>

            {/* Post Detail Modal */}
            {selectedPost && (
                <PostDetailModal
                    post={selectedPost}
                    saved={savedIds.has(selectedPost.id)}
                    onSave={toggleSave}
                    onClose={() => setSelectedPost(null)}
                />
            )}
        </>
    )
}
