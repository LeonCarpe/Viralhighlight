'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import Image from 'next/image'
import { Eye, Heart, MessageCircle, Share2, Bookmark, BookmarkCheck, Flame, PlayCircle, Clock, ExternalLink } from 'lucide-react'
import type { ScrapedVideo } from '@/lib/data/viral-library-db'

const PLATFORM_STYLES: Record<ScrapedVideo['platform'], { label: string; bg: string; text: string }> = {
    tiktok: { label: 'TikTok', bg: 'bg-black', text: 'text-white' },
    instagram: { label: 'Instagram', bg: 'bg-gradient-to-tr from-pink-500 to-orange-400', text: 'text-white' },
    youtube: { label: 'YouTube', bg: 'bg-red-600', text: 'text-white' },
}

const CATEGORY_COLORS: Record<string, string> = {
    education: 'bg-blue-50 text-blue-700 border-blue-100',
    motivation: 'bg-amber-50 text-amber-700 border-amber-100',
    storytelling: 'bg-purple-50 text-purple-700 border-purple-100',
    tutorial: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    entertainment: 'bg-rose-50 text-rose-700 border-rose-100',
}

function formatNum(n: number): string {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
    if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`
    return String(n)
}

interface Props {
    post: ScrapedVideo
    saved: boolean
    onSave: (post: ScrapedVideo) => void
    onClick: (post: ScrapedVideo) => void
}

export default function LibraryCard({ post, saved, onSave, onClick }: Props) {
    const tx = useTranslations('viral_library.card')
    const [imgError, setImgError] = useState(false)
    const platform = PLATFORM_STYLES[post.platform]

    return (
        <article
            className="group bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all overflow-hidden cursor-pointer"
            onClick={() => onClick(post)}
        >
            {/* Thumbnail */}
            <div className="relative h-44 bg-slate-100 overflow-hidden">
                {!imgError ? (
                    <Image
                        src={post.thumbnail}
                        alt={post.hookText}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={() => setImgError(true)}
                        sizes="(max-width: 768px) 100vw, 400px"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-200 to-slate-300">
                        <PlayCircle className="w-10 h-10 text-slate-400" />
                    </div>
                )}

                {/* Platform badge */}
                <span className={`absolute top-3 left-3 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${platform.bg} ${platform.text}`}>
                    {platform.label}
                </span>

                {/* Viral score */}
                <span className="absolute top-3 right-3 flex items-center gap-1 bg-black/70 backdrop-blur-sm text-white px-2.5 py-1 rounded-lg text-[10px] font-black">
                    <Flame className="w-3 h-3 text-orange-400" />
                    {post.viralityScore}
                </span>

                {/* Duration */}
                <span className="absolute bottom-3 right-3 flex items-center gap-1 bg-black/60 text-white text-[10px] font-bold px-2 py-0.5 rounded">
                    <Clock className="w-2.5 h-2.5" />
                    {post.durationSeconds}s
                </span>
            </div>

            {/* Body */}
            <div className="p-4">
                {/* Creator + category */}
                <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-500">{post.creatorUsername}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border capitalize ${CATEGORY_COLORS[post.contentCategory] ?? 'bg-slate-50 text-slate-600 border-slate-100'}`}>
                        {post.contentCategory}
                    </span>
                </div>

                {/* Hook */}
                <p className="text-sm font-bold text-slate-900 leading-snug line-clamp-2 mb-3">
                    &ldquo;{post.hookText}&rdquo;
                </p>

                {/* Pattern tags */}
                <div className="flex flex-wrap gap-1 mb-3">
                    {post.patternTags.slice(0, 3).map(tag => (
                        <span key={tag} className="text-[10px] font-semibold bg-brand-50 text-brand-700 px-2 py-0.5 rounded-full border border-brand-100 capitalize">
                            {tag}
                        </span>
                    ))}
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-4 gap-1 p-2 bg-slate-50 rounded-xl border border-slate-100 mb-3">
                    <div className="flex flex-col items-center py-1">
                        <Eye className="w-3.5 h-3.5 text-slate-400 mb-0.5" />
                        <span className="text-[10px] font-bold text-slate-700">{formatNum(post.views)}</span>
                    </div>
                    <div className="flex flex-col items-center py-1">
                        <Heart className="w-3.5 h-3.5 text-rose-400 mb-0.5" />
                        <span className="text-[10px] font-bold text-slate-700">{formatNum(post.likes)}</span>
                    </div>
                    <div className="flex flex-col items-center py-1">
                        <MessageCircle className="w-3.5 h-3.5 text-blue-400 mb-0.5" />
                        <span className="text-[10px] font-bold text-slate-700">{formatNum(post.comments)}</span>
                    </div>
                    <div className="flex flex-col items-center py-1">
                        <Share2 className="w-3.5 h-3.5 text-emerald-400 mb-0.5" />
                        <span className="text-[10px] font-bold text-slate-700">{formatNum(post.shares)}</span>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-slate-400 font-medium">
                        {tx.rich('engagement_rate', { rate: post.engagementRate.toFixed(1), b: chunks => <span className="text-slate-700 font-bold">{chunks}</span> })}
                    </span>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={e => { e.stopPropagation(); onSave(post) }}
                            className={`p-1.5 rounded-lg transition-colors ${saved ? 'text-brand-600 bg-brand-50' : 'text-slate-300 hover:text-brand-500 hover:bg-brand-50'}`}
                            aria-label={saved ? tx('unsave') : tx('save')}
                        >
                            {saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                        </button>
                        <a
                            href={post.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={e => e.stopPropagation()}
                            className="p-1.5 rounded-lg text-slate-300 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                            aria-label={tx('open_original')}
                        >
                            <ExternalLink className="w-4 h-4" />
                        </a>
                    </div>
                </div>
            </div>
        </article>
    )
}
