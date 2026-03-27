'use client'

import { useState, useEffect, useRef } from 'react'
import { useTranslations } from 'next-intl'
import { Search, Users, Eye, TrendingUp, ExternalLink, Info, Flame, Loader2 } from 'lucide-react'
import type { ScoredPost } from '@/lib/viral-analysis'
import PostCard from './PostCard'
import VideoAnalysisPanel from '@/components/dashboard/VideoAnalysisPanel'

type Platform = 'instagram' | 'tiktok' | 'youtube'
type Filter = 'all' | 'viral'
type SortBy = 'recent' | 'views'
type Status = 'idle' | 'loading' | 'polling' | 'results' | 'error'

interface AccountInfo {
    display_name: string
    thumbnail: string
    profile_url: string
    follower_count?: number
    is_demo?: boolean
}

interface SearchResult {
    account: AccountInfo
    baseline: { avgViews: number; avgEngagementRate: number; postsAnalyzed: number }
    viral_candidates: ScoredPost[]
    all_posts: ScoredPost[]
    total: number
    is_demo: boolean
}

function fmt(n?: number): string {
    if (!n) return '—'
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
    if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`
    return n.toLocaleString()
}

const PLATFORM_LABELS: Record<Platform, string> = {
    instagram: 'Instagram',
    tiktok: 'TikTok',
    youtube: 'YouTube',
}

const POLL_TIMEOUT_MS = 180_000  // 3 min — browser actor takes longer than API actor

function PlatformTab({ platform, active, onClick }: { platform: Platform; active: boolean; onClick: () => void }) {
    const icons: Record<Platform, React.ReactNode> = {
        instagram: (
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
            </svg>
        ),
        tiktok: (
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
            </svg>
        ),
        youtube: (
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
            </svg>
        ),
    }

    return (
        <button
            type="button"
            onClick={onClick}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                active
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-brand-300 hover:text-brand-600 dark:bg-zinc-900 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-brand-600 dark:hover:text-brand-400'
            }`}
        >
            {icons[platform]}
            {PLATFORM_LABELS[platform]}
        </button>
    )
}

interface PendingJob {
    jobId: string
    platform: 'instagram' | 'tiktok'
    username: string
    limit: number
}

export default function ViralAccountSearch() {
    const t = useTranslations('viral_radar')

    const [platform, setPlatform] = useState<Platform>('instagram')
    const [username, setUsername] = useState('')
    const [status, setStatus] = useState<Status>('idle')
    const [error, setError] = useState('')
    const [result, setResult] = useState<SearchResult | null>(null)
    const [filter, setFilter] = useState<Filter>('all')
    const [sortBy, setSortBy] = useState<SortBy>('recent')
    const [allLoaded, setAllLoaded] = useState(false)
    const [loadingMore, setLoadingMore] = useState(false)
    const [selectedPost, setSelectedPost] = useState<ScoredPost | null>(null)
    const [pollSeconds, setPollSeconds] = useState(0)

    // Suggestions dropdown
    type Suggestion = { username: string; full_name: string; profile_pic_url: string; is_verified: boolean }
    const [suggestions, setSuggestions] = useState<Suggestion[]>([])
    const [showSuggestions, setShowSuggestions] = useState(false)
    const inputRef = useRef<HTMLInputElement>(null)

    // Refs — synchronously updated, always accurate regardless of React batching
    const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)
    const pendingJobRef = useRef<PendingJob | null>(null)
    const lastJobIdRef = useRef<string | null>(null)   // persists after stopPolling for error display
    const pollStartRef = useRef<number>(0)              // timestamp when polling started

    useEffect(() => {
        return () => { if (pollRef.current) clearInterval(pollRef.current) }
    }, [])

    // Warm up instagram-service on mount so Render free-tier is awake before user searches
    useEffect(() => {
        fetch('/api/viral-radar/browse-account/warmup').catch(() => {})
    }, [])

    // Debounced real-time suggestions
    useEffect(() => {
        const q = username.replace(/^@/, '').trim()
        if (q.length < 2 || platform !== 'instagram') { setSuggestions([]); return }
        const timer = setTimeout(async () => {
            try {
                const res = await fetch(`/api/viral-radar/browse-account/search?q=${encodeURIComponent(q)}&platform=${platform}`)
                if (res.ok) setSuggestions(await res.json())
            } catch { /* silent */ }
        }, 300)
        return () => clearTimeout(timer)
    }, [username, platform])

    function stopPolling() {
        if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null }
        pendingJobRef.current = null
        // lastJobIdRef intentionally NOT cleared — needed for error display
    }

    async function pollJobStatus() {
        const job = pendingJobRef.current
        if (!job) return

        // Timeout check — clean, no side-effects inside state updater
        if (Date.now() - pollStartRef.current > POLL_TIMEOUT_MS) {
            stopPolling()
            setError(t('browse_timeout'))
            setStatus('error')
            return
        }

        try {
            const url = `/api/viral-radar/browse-account/status?jobId=${encodeURIComponent(job.jobId)}&platform=${job.platform}&username=${encodeURIComponent(job.username)}&limit=${job.limit}`
            const res = await fetch(url)
            const data = await res.json()

            if (data.pending) {
                setPollSeconds(s => s + 3)
                console.log(`[viral-radar] run ${job.jobId} still running (${Math.round((Date.now() - pollStartRef.current) / 1000)}s)`)
                return
            }

            stopPolling()

            if (!res.ok || data.error) {
                console.error(`[viral-radar] run ${job.jobId} failed — HTTP ${res.status}:`, data)
                setError(data.error ?? t('browse_network_error'))
                setStatus('error')
                return
            }

            console.log(`[viral-radar] run ${job.jobId} succeeded — ${data.total} posts`)
            setResult(data)
            setStatus('results')
        } catch (err) {
            console.error('[viral-radar] poll fetch error:', err)
            setPollSeconds(s => s + 3)
        }
    }

    async function search(handle?: string) {
        const clean = (handle ?? username).trim().replace(/^@/, '')
        if (!clean) return

        stopPolling()
        lastJobIdRef.current = null
        setUsername(clean)
        setStatus('loading')
        setError('')
        setResult(null)
        setFilter('all')
        setAllLoaded(false)
        setPollSeconds(0)

        try {
            const res = await fetch('/api/viral-radar/browse-account', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: clean, platform, limit: 20 }),
            })
            const data = await res.json()

            if (!res.ok) {
                setError(data.error ?? t('browse_network_error'))
                setStatus('error')
                return
            }

            if (data.pending && data.jobId) {
                // Set refs synchronously — always visible in next render regardless of batching
                lastJobIdRef.current = data.jobId
                pendingJobRef.current = {
                    jobId: data.jobId,
                    platform: data.platform,
                    username: data.username,
                    limit: data.limit ?? 30,
                }
                pollStartRef.current = Date.now()

                console.log(`[viral-radar] started run ${data.jobId} for ${data.platform}/@${data.username}`)
                setStatus('polling')
                setPollSeconds(0)

                // First immediate poll, then interval every 3s
                await pollJobStatus()
                pollRef.current = setInterval(() => { pollJobStatus() }, 3_000)
                return
            }

            setResult(data)
            setStatus('results')
        } catch {
            setError(t('browse_network_error'))
            setStatus('error')
        }
    }

    async function loadMore() {
        if (!result || loadingMore) return
        setLoadingMore(true)
        try {
            const res = await fetch('/api/viral-radar/browse-account', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, platform, limit: 100 }),
            })
            const data = await res.json()
            if (res.ok && data.all_posts) { setResult(data); setAllLoaded(true) }
        } catch { /* silencioso */ } finally {
            setLoadingMore(false)
        }
    }

    const displayedPosts: ScoredPost[] = (() => {
        if (status !== 'results' || !result) return []
        const base = filter === 'viral' ? result.viral_candidates : result.all_posts
        if (sortBy === 'views') return [...base].sort((a, b) => b.views - a.views)
        return base // 'recent' = API order (newest first)
    })()

    // Job ID for display — during polling use ref (synchronous), in error it also persists
    const displayJobId = lastJobIdRef.current

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
                {(['instagram', 'tiktok', 'youtube'] as Platform[]).map(p => (
                    <PlatformTab
                        key={p}
                        platform={p}
                        active={platform === p}
                        onClick={() => { stopPolling(); setPlatform(p); setResult(null); setStatus('idle') }}
                    />
                ))}
            </div>

            <form onSubmit={e => { e.preventDefault(); search() }} className="flex gap-3">
                <div className="relative flex-1">
                    <input
                        ref={inputRef}
                        type="text"
                        value={username}
                        onChange={e => { setUsername(e.target.value); setShowSuggestions(true) }}
                        onFocus={() => setShowSuggestions(true)}
                        onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                        placeholder={`@username · ${PLATFORM_LABELS[platform]}`}
                        disabled={status === 'loading' || status === 'polling'}
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 disabled:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-500 dark:disabled:bg-zinc-800"
                    />
                    {showSuggestions && suggestions.length > 0 && (
                        <ul className="absolute z-50 left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden dark:bg-zinc-900 dark:border-zinc-700">
                            {suggestions.slice(0, 6).map(s => (
                                <li key={s.username}>
                                    <button
                                        type="button"
                                        onMouseDown={() => { setUsername(s.username); setShowSuggestions(false); search(s.username) }}
                                        className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-zinc-800 text-left transition-colors"
                                    >
                                        {s.profile_pic_url
                                            ? <img src={`/api/img?url=${encodeURIComponent(s.profile_pic_url)}`} className="w-8 h-8 rounded-full object-cover flex-shrink-0" alt="" />
                                            : <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center flex-shrink-0 text-brand-600 font-black text-sm">{s.username[0]?.toUpperCase()}</div>
                                        }
                                        <div className="min-w-0">
                                            <p className="text-sm font-bold text-slate-900 dark:text-zinc-100 truncate">@{s.username} {s.is_verified && '✓'}</p>
                                            {s.full_name && <p className="text-xs text-slate-400 dark:text-zinc-500 truncate">{s.full_name}</p>}
                                        </div>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
                <button
                    type="submit"
                    disabled={status === 'loading' || status === 'polling' || !username.trim()}
                    className="px-6 py-3 rounded-xl bg-brand-600 text-white text-sm font-bold hover:bg-brand-700 transition-colors disabled:opacity-50 flex items-center gap-2 whitespace-nowrap"
                >
                    {(status === 'loading' || status === 'polling') ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                        <Search className="w-4 h-4" />
                    )}
                    {status === 'loading'
                        ? t('browse_starting')
                        : status === 'polling'
                        ? t('analyzing')
                        : t('analyzer_btn')}
                </button>
            </form>

            {status === 'idle' && (
                <p className="text-sm text-slate-500 flex items-center gap-1.5 dark:text-zinc-400">
                    <Info className="w-3.5 h-3.5 flex-shrink-0 text-slate-400 dark:text-zinc-500" />
                    {platform === 'youtube'
                        ? t('browse_yt_hint')
                        : t('browse_apify_hint', { platform: PLATFORM_LABELS[platform] })}
                </p>
            )}

            {status === 'polling' && (
                <div className="py-10 text-center">
                    <Loader2 className="w-8 h-8 text-brand-500 animate-spin mx-auto mb-4" />
                    <p className="text-sm font-bold text-slate-700 dark:text-zinc-200">
                        {t('browse_scraping', { username, platform: PLATFORM_LABELS[platform] })}
                    </p>
                    <p className="text-xs text-slate-400 dark:text-zinc-500 mt-1">
                        {pollSeconds}s · {t('browse_poll_hint')}
                    </p>
                    <div className="mt-3 h-1.5 w-48 mx-auto rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                        <div
                            className="h-full bg-brand-500 rounded-full transition-all duration-1000"
                            style={{ width: `${Math.min((pollSeconds / 90) * 100, 95)}%` }}
                        />
                    </div>
                    {displayJobId && (
                        <p className="mt-3 text-[11px] text-slate-400 dark:text-zinc-600 font-mono">
                            run:{' '}
                            <a
                                href={`https://console.apify.com/actors/runs/${displayJobId}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline hover:text-brand-500"
                            >
                                {displayJobId}
                            </a>
                        </p>
                    )}
                </div>
            )}

            {status === 'error' && (
                <div className="py-8 text-center bg-white rounded-2xl border border-rose-200 dark:bg-zinc-900 dark:border-rose-900/50 px-6">
                    <p className="text-rose-600 text-sm font-bold mb-2 dark:text-rose-400">{error}</p>
                    {displayJobId && (
                        <p className="text-xs text-slate-400 dark:text-zinc-500 mb-3 font-mono">
                            Run:{' '}
                            <a
                                href={`https://console.apify.com/actors/runs/${displayJobId}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline hover:text-brand-600 dark:hover:text-brand-400"
                            >
                                {displayJobId}
                            </a>
                        </p>
                    )}
                    <button onClick={() => setStatus('idle')} className="text-sm text-brand-600 hover:underline font-medium dark:text-brand-400">
                        {t('browse_try_another')}
                    </button>
                </div>
            )}

            {status === 'results' && result && (
                <div className="space-y-5">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 dark:bg-zinc-900 dark:border-zinc-800">
                        <div className="flex items-start justify-between gap-4 mb-4">
                            <div className="flex items-center gap-3">
                                {result.account.thumbnail ? (
                                    <img
                                        src={`/api/img?url=${encodeURIComponent(result.account.thumbnail)}`}
                                        alt=""
                                        className="w-14 h-14 rounded-full object-cover border-2 border-slate-100 flex-shrink-0 dark:border-zinc-800"
                                        onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
                                    />
                                ) : (
                                    <div className="w-14 h-14 rounded-full bg-brand-100 flex items-center justify-center flex-shrink-0 dark:bg-brand-900/30">
                                        <span className="text-brand-600 font-black text-xl dark:text-brand-400">
                                            {result.account.display_name?.[0]?.toUpperCase() ?? '@'}
                                        </span>
                                    </div>
                                )}
                                <div>
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <p className="font-extrabold text-slate-900 text-base dark:text-zinc-100">
                                            {result.account.display_name}
                                        </p>
                                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400">
                                            {platform}
                                        </span>
                                    </div>
                                    {result.account.follower_count != null && result.account.follower_count > 0 && (
                                        <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1 dark:text-zinc-400">
                                            <Users className="w-3 h-3" />
                                            {fmt(result.account.follower_count)} {t('browse_followers')}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <a
                                href={result.account.profile_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-shrink-0 text-xs font-bold text-brand-600 hover:text-brand-800 flex items-center gap-1 dark:text-brand-400"
                            >
                                <ExternalLink className="w-3 h-3" />
                                {t('view_profile')}
                            </a>
                        </div>

                        <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-100 dark:border-zinc-800">
                            {[
                                { label: t('browse_avg_views'), value: fmt(result.baseline.avgViews), icon: <Eye className="w-4 h-4 text-slate-400" /> },
                                { label: t('browse_avg_er'), value: `${(result.baseline.avgEngagementRate * 100).toFixed(1)}%`, icon: <TrendingUp className="w-4 h-4 text-slate-400" /> },
                                { label: t('browse_posts_count'), value: String(result.baseline.postsAnalyzed), icon: null },
                            ].map(({ label, value, icon }) => (
                                <div key={label} className="text-center">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-0.5 dark:text-zinc-500">{label}</p>
                                    <p className="text-lg font-extrabold text-slate-900 flex items-center justify-center gap-1 dark:text-zinc-100">
                                        {icon}{value}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            onClick={() => setFilter('all')}
                            className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
                                filter === 'all'
                                    ? 'bg-slate-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                                    : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300 dark:bg-zinc-900 dark:border-zinc-700 dark:text-zinc-300'
                            }`}
                        >
                            {t('browse_all_posts', { n: result.total })}
                        </button>
                        <button
                            onClick={() => setFilter('viral')}
                            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
                                filter === 'viral'
                                    ? 'bg-rose-600 text-white'
                                    : 'bg-white border border-slate-200 text-slate-600 hover:border-rose-300 hover:text-rose-600 dark:bg-zinc-900 dark:border-zinc-700 dark:text-zinc-300'
                            }`}
                        >
                            <Flame className="w-4 h-4" />
                            {t('browse_viral_n', { n: result.viral_candidates.length })}
                        </button>
                        <div className="ml-auto flex items-center gap-1 bg-slate-100 rounded-lg p-1 dark:bg-zinc-800">
                            <button
                                onClick={() => setSortBy('views')}
                                className={`px-3 py-1 rounded-md text-xs font-bold transition-colors ${sortBy === 'views' ? 'bg-white text-slate-900 shadow-sm dark:bg-zinc-700 dark:text-zinc-100' : 'text-slate-500 dark:text-zinc-400'}`}
                            >
                                <Eye className="w-3 h-3 inline mr-1" />
                                {t('browse_avg_views')}
                            </button>
                            <button
                                onClick={() => setSortBy('recent')}
                                className={`px-3 py-1 rounded-md text-xs font-bold transition-colors ${sortBy === 'recent' ? 'bg-white text-slate-900 shadow-sm dark:bg-zinc-700 dark:text-zinc-100' : 'text-slate-500 dark:text-zinc-400'}`}
                            >
                                🕐 {t('browse_sort_recent')}
                            </button>
                        </div>
                    </div>

                    {displayedPosts.length === 0 ? (
                        <div className="text-center py-14 bg-white rounded-2xl border border-slate-200 dark:bg-zinc-900 dark:border-zinc-800">
                            <Flame className="w-8 h-8 text-slate-300 mx-auto mb-3 dark:text-zinc-600" />
                            <p className="text-sm font-bold text-slate-700 dark:text-zinc-300">
                                {filter === 'viral' ? t('browse_no_viral_batch') : t('no_viral_found')}
                            </p>
                            {filter === 'viral' && (
                                <button onClick={() => setFilter('all')} className="mt-2 text-xs font-bold text-brand-600 hover:underline dark:text-brand-400">
                                    {t('show_all_posts')} →
                                </button>
                            )}
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                                {displayedPosts.map(post => (
                                    <PostCard key={post.video_id} post={post} onGetScript={setSelectedPost} />
                                ))}
                            </div>
                            {!allLoaded && result.total >= 10 && (
                                <div className="text-center pt-2">
                                    <button
                                        onClick={loadMore}
                                        disabled={loadingMore}
                                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-700 hover:border-brand-400 hover:text-brand-600 transition-colors disabled:opacity-50 dark:bg-zinc-900 dark:border-zinc-700 dark:text-zinc-300"
                                    >
                                        {loadingMore
                                            ? <><Loader2 className="w-4 h-4 animate-spin" />{t('analyzing')}…</>
                                            : <>↓ {t('browse_load_more')}</>
                                        }
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            )}

            {selectedPost && (
                <VideoAnalysisPanel post={selectedPost} onClose={() => setSelectedPost(null)} />
            )}
        </div>
    )
}
