'use client'

import { useState } from 'react'
import { Eye, Heart, MessageCircle, FileText, Play, X, ExternalLink } from 'lucide-react'
import { useTranslations } from 'next-intl'
import type { ScoredPost } from '@/lib/viral-analysis'

function fmt(n: number): string {
    if (!n) return '—'
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
    if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`
    return String(n)
}

const PLATFORM_COLORS: Record<string, string> = {
    youtube: 'bg-red-600',
    tiktok: 'bg-slate-900',
    instagram: 'bg-purple-600',
}

const PLATFORM_NAMES: Record<string, string> = {
    instagram: 'Instagram',
    tiktok: 'TikTok',
    youtube: 'YouTube',
}

/** CDN video URL = can be played directly with <video>.
 *  Instagram/TikTok web page URLs cannot be embedded. */
function isDirectVideoUrl(url: string): boolean {
    if (!url) return false
    if (url.includes('cdninstagram.com')) return true
    if (url.includes('fbcdn.net')) return true
    if (url.includes('tiktokcdn.com') || url.includes('tiktok-cdn')) return true
    if (url.includes('vm.tiktok.com') || url.includes('vt.tiktok.com')) return true
    // Generic mp4 on a non-platform-page domain
    if (url.includes('.mp4') && !url.includes('instagram.com/p/') && !url.includes('instagram.com/reel/')) return true
    return false
}

function ViralBadge({ status, score }: { status: string; score: number }) {
    if (score < 30) return null
    const style =
        status === 'high_viral' ? 'bg-rose-500 text-white' :
        status === 'viral'      ? 'bg-orange-500 text-white' :
                                  'bg-amber-400 text-white'
    return (
        <div className={`absolute top-2 right-2 ${style} text-[10px] font-black px-2 py-0.5 rounded-full shadow-md pointer-events-none`}>
            {status === 'high_viral' ? '🔥' : '📈'} {score}
        </div>
    )
}

interface Props {
    post: ScoredPost
    onGetScript: (post: ScoredPost) => void
}

export default function PostCard({ post, onGetScript }: Props) {
    const t = useTranslations('viral_radar')
    const [playing, setPlaying] = useState(false)
    const [videoError, setVideoError] = useState(false)
    const [showFallback, setShowFallback] = useState(false)

    const directVideoUrl = isDirectVideoUrl(post.video_url) ? post.video_url : null

    function handlePlay() {
        if (directVideoUrl) {
            setPlaying(true)
            setVideoError(false)
        } else {
            // No CDN URL — open lightbox with thumbnail + external link
            setShowFallback(true)
        }
    }

    function handleVideoError() {
        setVideoError(true)
        setPlaying(false)
        setShowFallback(true)
    }

    const hasMedia = !!(post.video_url || post.thumbnail)
    const externalUrl = post.video_url || null

    return (
        <>
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md hover:border-brand-300 transition-all group dark:bg-zinc-900 dark:border-zinc-800">
                {/* Thumbnail / Video — 9:16 vertical */}
                <div className="relative w-full" style={{ paddingBottom: '177.78%' }}>
                    <div className="absolute inset-0 bg-slate-100 dark:bg-zinc-800">

                        {/* Inline video player */}
                        {playing && directVideoUrl && !videoError ? (
                            <>
                                <video
                                    src={directVideoUrl}
                                    autoPlay
                                    controls
                                    playsInline
                                    className="w-full h-full object-cover"
                                    onError={handleVideoError}
                                />
                                {/* Close button */}
                                <button
                                    type="button"
                                    onClick={() => setPlaying(false)}
                                    className="absolute top-2 left-2 z-10 w-7 h-7 rounded-full bg-black/70 flex items-center justify-center text-white hover:bg-black/90"
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                                {/* Open externally */}
                                {externalUrl && (
                                    <a
                                        href={externalUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="absolute bottom-2 right-2 z-10 flex items-center gap-1 text-[10px] font-bold text-white bg-black/60 px-2 py-1 rounded-full hover:bg-black/90"
                                    >
                                        <ExternalLink className="w-3 h-3" />
                                        {PLATFORM_NAMES[post.platform] ?? post.platform}
                                    </a>
                                )}
                            </>
                        ) : (
                            <>
                                {/* Thumbnail */}
                                {post.thumbnail ? (
                                    <img
                                        src={`/api/img?url=${encodeURIComponent(post.thumbnail)}`}
                                        alt=""
                                        className="w-full h-full object-cover"
                                        loading="lazy"
                                        onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <FileText className="w-8 h-8 text-slate-300 dark:text-zinc-600" />
                                    </div>
                                )}

                                {/* Platform badge */}
                                <div className={`absolute top-2 left-2 text-white text-[9px] font-black uppercase px-1.5 py-0.5 rounded-full ${PLATFORM_COLORS[post.platform] ?? 'bg-slate-600'}`}>
                                    {post.platform}
                                </div>

                                {/* Viral badge */}
                                <ViralBadge status={post.viral_status} score={post.viral_score} />

                                {/* Play button */}
                                {hasMedia && (
                                    <button
                                        type="button"
                                        onClick={handlePlay}
                                        className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/30"
                                    >
                                        <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center shadow-lg">
                                            <Play className="w-5 h-5 text-slate-900 fill-slate-900 ml-0.5" />
                                        </div>
                                    </button>
                                )}
                            </>
                        )}
                    </div>
                </div>

                {/* Metrics + CTA */}
                <div className="p-3">
                    <p className="text-xs text-slate-600 dark:text-zinc-400 line-clamp-2 leading-snug mb-2 min-h-[2.5rem]">
                        {post.caption?.split('\n')[0]?.slice(0, 80) || '—'}
                    </p>
                    <div className="flex items-center gap-3 text-[11px] text-slate-400 dark:text-zinc-500 mb-3">
                        <span className="flex items-center gap-0.5"><Eye className="w-3 h-3" />{fmt(post.views)}</span>
                        <span className="flex items-center gap-0.5"><Heart className="w-3 h-3" />{fmt(post.likes)}</span>
                        <span className="flex items-center gap-0.5"><MessageCircle className="w-3 h-3" />{fmt(post.comments)}</span>
                    </div>
                    <button
                        onClick={() => onGetScript(post)}
                        className="w-full py-2 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-brand-600 transition-colors dark:bg-zinc-700 dark:hover:bg-brand-600"
                    >
                        {t('browse_get_script')}
                    </button>
                </div>
            </div>

            {/* Fallback lightbox — for when no CDN URL or video failed */}
            {showFallback && (
                <div
                    className="fixed inset-0 z-[100] bg-black/85 flex items-center justify-center p-4"
                    onClick={() => setShowFallback(false)}
                >
                    <div
                        className="relative bg-zinc-900 rounded-2xl overflow-hidden w-full max-w-xs shadow-2xl"
                        onClick={e => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            onClick={() => setShowFallback(false)}
                            className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-black/60 flex items-center justify-center text-white hover:bg-black/90 transition-colors"
                        >
                            <X className="w-4 h-4" />
                        </button>

                        {post.thumbnail ? (
                            <img
                                src={`/api/img?url=${encodeURIComponent(post.thumbnail)}`}
                                alt=""
                                className="w-full aspect-[9/16] object-cover"
                            />
                        ) : (
                            <div className="w-full aspect-[9/16] bg-zinc-800 flex items-center justify-center">
                                <Play className="w-14 h-14 text-zinc-600" />
                            </div>
                        )}

                        <div className="p-4">
                            {post.caption && (
                                <p className="text-sm text-white/80 line-clamp-3 mb-3 leading-relaxed">
                                    {post.caption.slice(0, 160)}
                                </p>
                            )}
                            <div className="flex items-center gap-4 text-xs text-white/50 mb-4">
                                <span><Eye className="w-3 h-3 inline mr-1" />{fmt(post.views)}</span>
                                <span><Heart className="w-3 h-3 inline mr-1" />{fmt(post.likes)}</span>
                                <span><MessageCircle className="w-3 h-3 inline mr-1" />{fmt(post.comments)}</span>
                            </div>
                            {externalUrl && (
                                <a
                                    href={externalUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full py-2.5 rounded-xl bg-brand-600 text-white text-sm font-bold flex items-center justify-center gap-2 hover:bg-brand-700 transition-colors"
                                >
                                    <ExternalLink className="w-4 h-4" />
                                    Ver en {PLATFORM_NAMES[post.platform] ?? post.platform}
                                </a>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
