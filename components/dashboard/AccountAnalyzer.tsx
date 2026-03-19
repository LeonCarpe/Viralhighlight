'use client'

import { useState } from 'react'
import { useTranslations, useLocale } from 'next-intl'
import { Search, Flame, TrendingUp, Eye, Heart, MessageCircle, AlertCircle, Info } from 'lucide-react'
import type { ScoredPost } from '@/lib/viral-analysis'
import VideoAnalysisPanel from './VideoAnalysisPanel'

type Platform = 'youtube' | 'tiktok' | 'instagram'

const PLATFORMS: { value: Platform; label: string; color: string }[] = [
    { value: 'youtube', label: 'YouTube', color: 'bg-rose-100 text-rose-700' },
    { value: 'tiktok', label: 'TikTok', color: 'bg-slate-900 text-white' },
    { value: 'instagram', label: 'Instagram', color: 'bg-gradient-to-br from-purple-500 to-rose-500 text-white' },
]

interface AccountResult {
    account: { display_name: string; thumbnail: string; profile_url: string; follower_count?: number; is_demo?: boolean }
    baseline: { avgViews: number; avgEngagementRate: number; postsAnalyzed: number }
    viral_candidates: ScoredPost[]
    all_posts: ScoredPost[]
    total: number
    is_demo: boolean
}

function PlatformBadge({ platform }: { platform: string }) {
    const colors: Record<string, string> = {
        youtube: 'bg-rose-100 text-rose-700',
        tiktok: 'bg-slate-800 text-white',
        instagram: 'bg-purple-100 text-purple-700',
    }
    return (
        <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${colors[platform] ?? 'bg-slate-100 text-slate-600'}`}>
            {platform}
        </span>
    )
}

function ViralBadge({ status, score }: { status: string; score: number }) {
    if (status === 'high_viral') return <span className="text-[10px] font-black bg-rose-500 text-white px-2 py-0.5 rounded-full">🔥 {score}</span>
    if (status === 'viral') return <span className="text-[10px] font-black bg-orange-400 text-white px-2 py-0.5 rounded-full">📈 {score}</span>
    if (status === 'rising') return <span className="text-[10px] font-black bg-amber-400 text-white px-2 py-0.5 rounded-full">⚡ {score}</span>
    return <span className="text-[10px] font-bold bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">{score}</span>
}

export default function AccountAnalyzer() {
    const t = useTranslations('viral_radar')
    const locale = useLocale()

    const [platform, setPlatform] = useState<Platform>('youtube')
    const [username, setUsername] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [result, setResult] = useState<AccountResult | null>(null)
    const [selectedPost, setSelectedPost] = useState<ScoredPost | null>(null)
    const [showAll, setShowAll] = useState(false)

    async function analyze(e: React.FormEvent) {
        e.preventDefault()
        if (!username.trim()) return
        setLoading(true)
        setError('')
        setResult(null)
        setShowAll(false)

        try {
            const res = await fetch('/api/viral-radar/analyze-account', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: username.trim(), platform }),
            })
            const data = await res.json()

            if (!res.ok) {
                if (res.status === 402) {
                    setError(t('insufficient_credits'))
                } else if (data.code && ['no_posts_found', 'account_private'].includes(data.code)) {
                    setError(t(data.code as Parameters<typeof t>[0]))
                } else {
                    setError(t('error_analyze'))
                }
                return
            }

            setResult(data)
        } catch {
            setError(t('error_analyze'))
        } finally {
            setLoading(false)
        }
    }

    const displayPosts = showAll
        ? result?.all_posts ?? []
        : result?.viral_candidates ?? []

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                    <Search className="w-5 h-5 text-brand-500" />
                    {t('analyzer_title')}
                </h2>
                <p className="text-sm text-slate-500 mt-1">{t('analyzer_subtitle')}</p>
            </div>

            {/* Search form */}
            <form onSubmit={analyze} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {PLATFORMS.map(p => (
                        <button
                            key={p.value}
                            type="button"
                            onClick={() => setPlatform(p.value)}
                            className={`py-3 rounded-xl text-sm font-bold border-2 transition-colors ${platform === p.value
                                ? 'border-brand-500 bg-brand-50 text-brand-700'
                                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                                }`}
                        >
                            {p.label}
                        </button>
                    ))}
                </div>

                <div className="flex gap-3">
                    <input
                        type="text"
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        placeholder={t('analyzer_username_placeholder')}
                        className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                        disabled={loading}
                    />
                    <button
                        type="submit"
                        disabled={loading || !username.trim()}
                        className="px-6 py-3 rounded-xl bg-brand-600 text-white text-sm font-bold hover:bg-brand-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                    >
                        {loading
                            ? <div className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin" />
                            : <Search className="w-4 h-4" />}
                        {loading ? t('analyzing') : t('analyzer_btn')}
                    </button>
                </div>

                <p className="text-xs text-slate-400 flex items-center gap-1">
                    <Info className="w-3 h-3" />
                    {t('analyzer_cost_note')}
                </p>
            </form>

            {error && (
                <div className="flex items-center gap-2 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-4 py-3">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    {error}
                </div>
            )}

            {/* Results */}
            {result && (
                <div className="space-y-5">
                    {/* Account card */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                        <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                {result.account.thumbnail ? (
                                    <img src={result.account.thumbnail} alt="" className="w-12 h-12 rounded-full object-cover border-2 border-slate-100" />
                                ) : (
                                    <div className="w-12 h-12 rounded-full bg-brand-100 flex items-center justify-center">
                                        <span className="text-brand-600 font-black text-lg">{result.account.display_name[0]}</span>
                                    </div>
                                )}
                                <div>
                                    <div className="flex items-center gap-2">
                                        <p className="font-extrabold text-slate-900">{result.account.display_name}</p>
                                        <PlatformBadge platform={platform} />
                                        {result.is_demo && (
                                            <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                                                {t('demo_data')}
                                            </span>
                                        )}
                                    </div>
                                    {result.account.follower_count != null && result.account.follower_count > 0 && (
                                        <p className="text-xs text-slate-500">
                                            {result.account.follower_count.toLocaleString()} {locale === 'es' ? 'seguidores' : 'followers'}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <a
                                href={result.account.profile_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs font-bold text-brand-600 hover:text-brand-800"
                            >
                                {t('view_profile')}
                            </a>
                        </div>

                        {/* Baseline metrics */}
                        <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-slate-100">
                            <div className="text-center">
                                <p className="text-xs text-slate-500 font-bold uppercase">{locale === 'es' ? 'Avg Vistas' : 'Avg Views'}</p>
                                <p className="text-lg font-extrabold text-slate-900">{Math.round(result.baseline.avgViews).toLocaleString()}</p>
                            </div>
                            <div className="text-center">
                                <p className="text-xs text-slate-500 font-bold uppercase">{locale === 'es' ? 'Avg ER' : 'Avg ER'}</p>
                                <p className="text-lg font-extrabold text-slate-900">{(result.baseline.avgEngagementRate * 100).toFixed(1)}%</p>
                            </div>
                            <div className="text-center">
                                <p className="text-xs text-slate-500 font-bold uppercase">{locale === 'es' ? 'Posts analizados' : 'Posts analyzed'}</p>
                                <p className="text-lg font-extrabold text-slate-900">{result.baseline.postsAnalyzed}</p>
                            </div>
                        </div>
                    </div>

                    {/* Viral summary */}
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                            <Flame className="w-5 h-5 text-rose-500" />
                            <h3 className="text-base font-extrabold text-slate-900">
                                {result.viral_candidates.length} {t('viral_videos_found')}
                                <span className="text-sm font-normal text-slate-500 ml-1">/ {result.total} {t('total')}</span>
                            </h3>
                        </div>
                        <button
                            onClick={() => setShowAll(v => !v)}
                            className="text-xs font-bold text-brand-600 hover:text-brand-800"
                        >
                            {showAll ? t('show_viral_only') : t('show_all_posts')}
                        </button>
                    </div>

                    {/* Video list */}
                    {displayPosts.length === 0 ? (
                        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
                            <TrendingUp className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                            <p className="text-sm font-bold text-slate-700">{t('no_viral_found')}</p>
                            <p className="text-xs text-slate-500 mt-1">{t('no_viral_hint')}</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {displayPosts.map(post => (
                                <div
                                    key={post.video_id}
                                    className="group bg-white rounded-2xl border border-slate-200 p-4 hover:border-brand-300 hover:shadow-sm transition-all cursor-pointer"
                                    onClick={() => setSelectedPost(post)}
                                >
                                    <div className="flex gap-4">
                                        {post.thumbnail && (
                                            <img
                                                src={post.thumbnail}
                                                alt=""
                                                className="w-16 h-12 rounded-lg object-cover flex-shrink-0 bg-slate-100"
                                                onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
                                            />
                                        )}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-start justify-between gap-2 mb-1">
                                                <p className="text-sm font-semibold text-slate-800 line-clamp-2 leading-snug">
                                                    {post.caption.split('\n')[0].slice(0, 90)}
                                                </p>
                                                <ViralBadge status={post.viral_status} score={post.viral_score} />
                                            </div>
                                            <div className="flex items-center gap-3 text-xs text-slate-500">
                                                <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{post.views.toLocaleString()}</span>
                                                <span className="flex items-center gap-1"><Heart className="w-3 h-3" />{post.likes.toLocaleString()}</span>
                                                <span className="flex items-center gap-1"><MessageCircle className="w-3 h-3" />{post.comments.toLocaleString()}</span>
                                                <span className="font-bold text-brand-500">{post.views_multiplier.toFixed(1)}x</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            className="text-xs font-bold text-brand-600 bg-brand-50 hover:bg-brand-100 px-3 py-1.5 rounded-lg transition-colors"
                                            onClick={e => { e.stopPropagation(); setSelectedPost(post) }}
                                        >
                                            {t('analyze_this_video')} →
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {selectedPost && (
                <VideoAnalysisPanel
                    post={selectedPost}
                    onClose={() => setSelectedPost(null)}
                />
            )}
        </div>
    )
}
