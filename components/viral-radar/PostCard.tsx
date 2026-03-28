'use client'

import { useRef, useState } from 'react'
import { Eye, Heart, MessageCircle, FileText, Volume2, VolumeX, ExternalLink } from 'lucide-react'
import { useTranslations } from 'next-intl'
import type { ScoredPost } from '@/lib/viral-analysis'

function fmt(n: number): string {
    if (!n) return '—'
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
    if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`
    return String(n)
}

const PLATFORM_COLORS: Record<string, string> = {
    youtube:   'bg-red-600',
    tiktok:    'bg-slate-900',
    instagram: 'bg-purple-600',
}

function isDirectVideoUrl(url: string): boolean {
    if (!url) return false
    if (url.includes('cdninstagram.com')) return true
    if (url.includes('fbcdn.net')) return true
    if (url.includes('tiktokcdn.com') || url.includes('tiktok-cdn')) return true
    if (url.includes('.mp4') && !url.includes('instagram.com/p/') && !url.includes('instagram.com/reel/')) return true
    return false
}

/** Returns the public page URL for the post (not the CDN/video URL). */
function getPostPageUrl(platform: string, videoId: string, videoUrl: string): string {
    if (platform === 'instagram') return `https://www.instagram.com/reel/${videoId}/`
    if (platform === 'youtube')   return `https://www.youtube.com/watch?v=${videoId}`
    return videoUrl // TikTok: video_url is already the page URL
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

    const directVideoUrl = isDirectVideoUrl(post.video_url)
        ? `/api/video-proxy?url=${encodeURIComponent(post.video_url)}`
        : null

    const videoRef    = useRef<HTMLVideoElement>(null)
    const hoverTimer  = useRef<ReturnType<typeof setTimeout> | null>(null)
    const [videoActive, setVideoActive] = useState(false)
    const [muted,       setMuted]       = useState(true)
    const [videoError,  setVideoError]  = useState(false)

    // ── hover: start preview after 350ms ────────────────────────────────────
    function handleMouseEnter() {
        if (!directVideoUrl || videoError) return
        hoverTimer.current = setTimeout(() => setVideoActive(true), 350)
    }

    function handleMouseLeave() {
        if (hoverTimer.current) clearTimeout(hoverTimer.current)
        setVideoActive(false)
        setMuted(true)
    }

    const pageUrl = getPostPageUrl(post.platform, post.video_id, post.video_url)

    // click on the media area: toggle sound if video is playing, else open link
    function handleMediaClick(e: React.MouseEvent) {
        e.stopPropagation()
        if (videoActive && directVideoUrl) {
            setMuted(m => !m)
        } else if (pageUrl) {
            window.open(pageUrl, '_blank', 'noopener,noreferrer')
        }
    }

    return (
        <div
            className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md hover:border-brand-300 transition-all group dark:bg-zinc-900 dark:border-zinc-800"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
            {/* Thumbnail / Video — 9:16 */}
            <div
                className="relative w-full cursor-pointer"
                style={{ paddingBottom: '177.78%' }}
                onClick={handleMediaClick}
            >
                <div className="absolute inset-0 bg-slate-100 dark:bg-zinc-800">

                    {/* Thumbnail (always rendered, hidden when video is active) */}
                    {post.thumbnail ? (
                        <img
                            src={`/api/img?url=${encodeURIComponent(post.thumbnail)}`}
                            alt=""
                            className={`w-full h-full object-cover transition-opacity duration-200 ${videoActive ? 'opacity-0' : 'opacity-100'}`}
                            loading="lazy"
                            onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
                        />
                    ) : (
                        <div className={`w-full h-full flex items-center justify-center ${videoActive ? 'hidden' : ''}`}>
                            <FileText className="w-8 h-8 text-slate-300 dark:text-zinc-600" />
                        </div>
                    )}

                    {/* Inline video — plays on hover, muted by default */}
                    {videoActive && directVideoUrl && (
                        <video
                            ref={videoRef}
                            src={directVideoUrl}
                            autoPlay
                            muted={muted}
                            loop
                            playsInline
                            className="absolute inset-0 w-full h-full object-cover"
                            onError={() => { setVideoError(true); setVideoActive(false) }}
                        />
                    )}

                    {/* Platform badge */}
                    <div className={`absolute top-2 left-2 text-white text-[9px] font-black uppercase px-1.5 py-0.5 rounded-full ${PLATFORM_COLORS[post.platform] ?? 'bg-slate-600'}`}>
                        {post.platform}
                    </div>

                    {/* Viral badge */}
                    <ViralBadge status={post.viral_status} score={post.viral_score} />

                    {/* Sound toggle — visible while video is playing */}
                    {videoActive && directVideoUrl && (
                        <button
                            type="button"
                            onClick={e => { e.stopPropagation(); setMuted(m => !m) }}
                            className="absolute bottom-2 right-2 z-10 w-7 h-7 rounded-full bg-black/60 flex items-center justify-center text-white hover:bg-black/90 transition-colors"
                        >
                            {muted
                                ? <VolumeX className="w-3.5 h-3.5" />
                                : <Volume2 className="w-3.5 h-3.5" />
                            }
                        </button>
                    )}

                    {/* Hover hint when video can't play inline — show external link icon */}
                    {!directVideoUrl && pageUrl && (
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/30">
                            <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center shadow-lg">
                                <ExternalLink className="w-5 h-5 text-slate-900" />
                            </div>
                        </div>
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
    )
}
