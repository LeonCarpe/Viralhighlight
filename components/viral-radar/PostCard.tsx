'use client'

import { useRef, useState } from 'react'
import { Eye, Heart, MessageCircle, FileText, Volume2, VolumeX, Play, Loader2 } from 'lucide-react'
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
function getPostPageUrl(post: ScoredPost): string {
    if (post.platform === 'instagram') {
        // Prefer shortcode (alphanumeric) — numeric video_id is NOT a valid reel URL
        const shortcode = getInstagramShortcode(post)
        if (shortcode) return `https://www.instagram.com/reel/${shortcode}/`
        // If video_url is already a page URL, use it directly
        if (post.video_url.includes('instagram.com/')) return post.video_url
        return 'https://www.instagram.com/'
    }
    if (post.platform === 'youtube') return `https://www.youtube.com/watch?v=${post.video_id}`
    return post.video_url // TikTok: video_url is already the page URL
}

/**
 * Returns the Instagram shortcode for a post.
 * Prefers post.video_id (set to shortcode by mapServicePosts) when it looks
 * like a real shortcode (contains letters), otherwise falls back to URL parsing.
 */
function getInstagramShortcode(post: ScoredPost): string | null {
    if (post.platform !== 'instagram') return null
    // video_id is the shortcode when it contains at least one letter (not a numeric ID)
    if (post.video_id && /[A-Za-z_-]/.test(post.video_id) && post.video_id.length <= 20) {
        return post.video_id
    }
    // Fallback: extract from page URL
    const m = post.video_url.match(/instagram\.com\/(?:p|reel|tv)\/([A-Za-z0-9_-]{8,20})/)
    return m?.[1] ?? null
}

/**
 * Module-level cache so resolved CDN URLs persist across
 * re-renders and card hover cycles for the session lifetime.
 * key: shortcode → value: proxy URL
 */
const resolvedCache = new Map<string, string>()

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

    // CDN URL known at render time (from the API response)
    const directVideoUrl = isDirectVideoUrl(post.video_url)
        ? `/api/video-proxy?url=${encodeURIComponent(post.video_url)}`
        : null

    const videoRef       = useRef<HTMLVideoElement>(null)
    const hoverTimer     = useRef<ReturnType<typeof setTimeout> | null>(null)
    const isHovering     = useRef(false)
    const [videoActive,  setVideoActive]  = useState(false)
    const [muted,        setMuted]        = useState(true)
    const [videoError,   setVideoError]   = useState(false)
    // When the pre-fetched CDN URL expires/fails, skip it and resolve fresh
    const [skipDirect,   setSkipDirect]   = useState(false)
    // CDN URL resolved on-demand (hover → instagram-service)
    const [resolvedUrl,  setResolvedUrl]  = useState<string | null>(
        // Warm from module cache if we already resolved this shortcode
        (() => {
            const sc = getInstagramShortcode(post)
            return sc ? (resolvedCache.get(sc) ?? null) : null
        })()
    )
    const [resolving,    setResolving]    = useState(false)

    // The URL to use for playback (direct if available and not expired, else resolved)
    const activeUrl = (directVideoUrl && !skipDirect) ? directVideoUrl : resolvedUrl

    // ── hover handlers ────────────────────────────────────────────────────────

    function handleMouseEnter() {
        if (videoError) return
        isHovering.current = true

        if (activeUrl) {
            // CDN URL already known — start hover timer
            hoverTimer.current = setTimeout(() => setVideoActive(true), 350)
            return
        }

        // Instagram: try to resolve CDN URL on demand from instagram-service
        if (post.platform === 'instagram' && !resolving) {
            const shortcode = getInstagramShortcode(post)
            if (!shortcode) return

            hoverTimer.current = setTimeout(async () => {
                if (!isHovering.current) return

                // Check module cache (might have been resolved by another card instance)
                const cached = resolvedCache.get(shortcode)
                if (cached) {
                    setResolvedUrl(cached)
                    setVideoActive(true)
                    return
                }

                setResolving(true)
                try {
                    const res = await fetch(`/api/viral-radar/video-url?shortcode=${shortcode}`, {
                        signal: AbortSignal.timeout(10_000),
                    })
                    if (!res.ok || !isHovering.current) return
                    const data = await res.json()
                    if (!data.video_url || !isHovering.current) return

                    const url = `/api/video-proxy?url=${encodeURIComponent(data.video_url)}`
                    resolvedCache.set(shortcode, url)
                    setResolvedUrl(url)
                    setVideoActive(true)
                } catch { /* silent — overlay stays visible */ } finally {
                    setResolving(false)
                }
            }, 350)
        }
    }

    function handleMouseLeave() {
        isHovering.current = false
        if (hoverTimer.current) clearTimeout(hoverTimer.current)
        setVideoActive(false)
        setMuted(true)
        setResolving(false)
    }

    const pageUrl = getPostPageUrl(post)

    // click on the media area: toggle sound if video is playing, else open link
    function handleMediaClick(e: React.MouseEvent) {
        e.stopPropagation()
        if (videoActive && activeUrl) {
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

                    {/* Inline video — plays on hover */}
                    {videoActive && activeUrl && (
                        <video
                            ref={videoRef}
                            src={activeUrl}
                            autoPlay
                            muted={muted}
                            loop
                            playsInline
                            className="absolute inset-0 w-full h-full object-cover"
                            onError={() => {
                                setVideoActive(false)
                                // If the pre-fetched CDN URL expired, resolve a fresh one
                                if (directVideoUrl && !skipDirect && post.platform === 'instagram') {
                                    setSkipDirect(true)
                                    const shortcode = getInstagramShortcode(post)
                                    if (!shortcode) { setVideoError(true); return }
                                    const cached = resolvedCache.get(shortcode)
                                    if (cached) { setResolvedUrl(cached); setVideoActive(true); return }
                                    setResolving(true)
                                    fetch(`/api/viral-radar/video-url?shortcode=${shortcode}`, { signal: AbortSignal.timeout(10_000) })
                                        .then(async r => {
                                            if (!r.ok) { setVideoError(true); return }
                                            const data = await r.json()
                                            if (!data.video_url) { setVideoError(true); return }
                                            const url = `/api/video-proxy?url=${encodeURIComponent(data.video_url)}`
                                            resolvedCache.set(shortcode, url)
                                            setResolvedUrl(url)
                                            setVideoActive(true)
                                        })
                                        .catch(() => setVideoError(true))
                                        .finally(() => setResolving(false))
                                } else {
                                    setVideoError(true)
                                }
                            }}
                        />
                    )}

                    {/* Platform badge */}
                    <div className={`absolute top-2 left-2 text-white text-[9px] font-black uppercase px-1.5 py-0.5 rounded-full ${PLATFORM_COLORS[post.platform] ?? 'bg-slate-600'}`}>
                        {post.platform}
                    </div>

                    {/* Viral badge */}
                    <ViralBadge status={post.viral_status} score={post.viral_score} />

                    {/* Sound toggle — visible while video is playing */}
                    {videoActive && activeUrl && (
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

                    {/* Overlay: resolving (spinner) or watch-on-platform (play button) */}
                    {!activeUrl && pageUrl && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-black/50">
                            {resolving ? (
                                <Loader2 className="w-8 h-8 text-white animate-spin" />
                            ) : (
                                <>
                                    <div className="w-14 h-14 rounded-full border-2 border-white/70 bg-white/20 flex items-center justify-center shadow-xl mb-2.5 backdrop-blur-sm">
                                        <Play className="w-6 h-6 text-white fill-white ml-0.5" />
                                    </div>
                                    <span className="text-white text-[11px] font-bold bg-black/50 px-3 py-1 rounded-full backdrop-blur-sm">
                                        {t(`browse_watch_${post.platform}` as any) ?? t('browse_watch_video')}
                                    </span>
                                </>
                            )}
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
