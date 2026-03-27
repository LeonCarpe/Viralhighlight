'use client'

import { useState } from 'react'
import { Eye, Heart, MessageCircle, FileText, Play, X } from 'lucide-react'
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

function ViralBadge({ status, score }: { status: string; score: number }) {
    if (score < 45) return null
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

/** Returns an embed iframe URL for Instagram/TikTok, or null if not embeddable */
function getEmbedUrl(post: ScoredPost): string | null {
    const url = post.video_url ?? ''
    if (post.platform === 'instagram') {
        const m = url.match(/\/(?:p|reel)\/([A-Za-z0-9_-]+)/)
        if (m) return `https://www.instagram.com/p/${m[1]}/embed/`
    }
    if (post.platform === 'tiktok' && post.video_id) {
        return `https://www.tiktok.com/embed/${post.video_id}/`
    }
    return null
}

interface Props {
    post: ScoredPost
    onGetScript: (post: ScoredPost) => void
}

export default function PostCard({ post, onGetScript }: Props) {
    const t = useTranslations('viral_radar')
    const [showVideo, setShowVideo] = useState(false)
    const embedUrl = getEmbedUrl(post)

    return (
        <>
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md hover:border-brand-300 transition-all group dark:bg-zinc-900 dark:border-zinc-800">
                {/* Thumbnail — 9:16 vertical */}
                <div className="relative w-full" style={{ paddingBottom: '177.78%' }}>
                    <div className="absolute inset-0 bg-slate-100 dark:bg-zinc-800">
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

                        {/* Platform badge top-left */}
                        <div className={`absolute top-2 left-2 text-white text-[9px] font-black uppercase px-1.5 py-0.5 rounded-full ${PLATFORM_COLORS[post.platform] ?? 'bg-slate-600'}`}>
                            {post.platform}
                        </div>

                        {/* Viral badge top-right */}
                        <ViralBadge status={post.viral_status} score={post.viral_score} />

                        {/* Play button — inline embed when available, otherwise external link */}
                        {post.video_url && (
                            embedUrl ? (
                                <button
                                    type="button"
                                    onClick={() => setShowVideo(true)}
                                    className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/30"
                                >
                                    <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center shadow-lg">
                                        <Play className="w-5 h-5 text-slate-900 fill-slate-900 ml-0.5" />
                                    </div>
                                </button>
                            ) : (
                                <a
                                    href={post.video_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={e => e.stopPropagation()}
                                    className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/30"
                                >
                                    <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center shadow-lg">
                                        <Play className="w-5 h-5 text-slate-900 fill-slate-900 ml-0.5" />
                                    </div>
                                </a>
                            )
                        )}
                    </div>
                </div>

                {/* Metrics + CTA */}
                <div className="p-3">
                    <p className="text-xs text-slate-600 dark:text-zinc-400 line-clamp-2 leading-snug mb-2 min-h-[2.5rem]">
                        {post.caption?.split('\n')[0]?.slice(0, 80) || '—'}
                    </p>
                    <div className="flex items-center gap-3 text-[11px] text-slate-400 dark:text-zinc-500 mb-3">
                        <span className="flex items-center gap-0.5">
                            <Eye className="w-3 h-3" />
                            {fmt(post.views)}
                        </span>
                        <span className="flex items-center gap-0.5">
                            <Heart className="w-3 h-3" />
                            {fmt(post.likes)}
                        </span>
                        <span className="flex items-center gap-0.5">
                            <MessageCircle className="w-3 h-3" />
                            {fmt(post.comments)}
                        </span>
                    </div>
                    <button
                        onClick={() => onGetScript(post)}
                        className="w-full py-2 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-brand-600 transition-colors dark:bg-zinc-700 dark:hover:bg-brand-600"
                    >
                        {t('browse_get_script')}
                    </button>
                </div>
            </div>

            {/* Inline video modal overlay */}
            {showVideo && embedUrl && (
                <div
                    className="fixed inset-0 z-[100] bg-black/85 flex items-center justify-center p-4"
                    onClick={() => setShowVideo(false)}
                >
                    <div className="relative" onClick={e => e.stopPropagation()}>
                        <button
                            type="button"
                            onClick={() => setShowVideo(false)}
                            className="absolute -top-10 right-0 flex items-center gap-1.5 text-white/80 hover:text-white text-sm font-bold transition-colors"
                        >
                            <X className="w-4 h-4" /> Cerrar
                        </button>
                        <iframe
                            src={embedUrl}
                            className="rounded-xl border-0 block"
                            style={{ width: '340px', height: '620px' }}
                            allowFullScreen
                            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture"
                            loading="lazy"
                        />
                    </div>
                </div>
            )}
        </>
    )
}
