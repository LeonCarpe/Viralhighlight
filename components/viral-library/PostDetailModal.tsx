'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import Image from 'next/image'
import {
    X, Eye, Heart, MessageCircle, Share2, Bookmark, BookmarkCheck,
    Flame, Clock, ExternalLink, Sparkles, ChevronDown, ChevronUp,
    Zap, PlayCircle, Tag, Copy, Check
} from 'lucide-react'
import type { ScrapedVideo } from '@/lib/data/viral-library-db'

function formatNum(n: number): string {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
    if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`
    return String(n)
}

const PLATFORM_STYLES: Record<ScrapedVideo['platform'], { label: string; bg: string; text: string }> = {
    tiktok: { label: 'TikTok', bg: 'bg-black', text: 'text-white' },
    instagram: { label: 'Instagram', bg: 'bg-gradient-to-tr from-pink-500 to-orange-400', text: 'text-white' },
    youtube: { label: 'YouTube', bg: 'bg-red-600', text: 'text-white' },
}

interface GeneratedIdeas {
    hooks: string[]
    videoIdeas: string[]
    adaptedScript: string
}

interface Props {
    post: ScrapedVideo | null
    saved: boolean
    onSave: (post: ScrapedVideo) => void
    onClose: () => void
}

export default function PostDetailModal({ post, saved, onSave, onClose }: Props) {
    const tx = useTranslations('viral_library.post_modal')
    const [niche, setNiche] = useState('')
    const [loading, setLoading] = useState(false)
    const [ideas, setIdeas] = useState<GeneratedIdeas | null>(null)
    const [ideasError, setIdeasError] = useState('')
    const [copiedIdx, setCopiedIdx] = useState<number | null>(null)
    const [showScript, setShowScript] = useState(false)

    if (!post) return null

    const platform = PLATFORM_STYLES[post.platform]

    async function generateIdeas() {
        if (!niche.trim() || !post) return
        setLoading(true)
        setIdeasError('')
        setIdeas(null)

        try {
            const res = await fetch('/api/viral-library/generate-ideas', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ postId: post.id, userNiche: niche }),
            })
            if (!res.ok) {
                setIdeasError(ideasErrorMessage(tx, res.status))
                return
            }
            setIdeas(await res.json())
        } catch {
            setIdeasError(ideasErrorMessage(tx))
        } finally {
            setLoading(false)
        }
    }

    function copyText(text: string, idx: number) {
        navigator.clipboard.writeText(text)
        setCopiedIdx(idx)
        setTimeout(() => setCopiedIdx(null), 1500)
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
            onClick={e => { if (e.target === e.currentTarget) onClose() }}
            role="dialog"
            aria-modal="true"
            aria-label={tx('viral_post_details')}
        >
            <div className="bg-white w-full sm:max-w-2xl sm:rounded-3xl rounded-t-3xl max-h-[95vh] overflow-y-auto shadow-2xl">
                {/* Header */}
                <div className="sticky top-0 bg-white/90 backdrop-blur-sm border-b border-slate-100 flex items-center justify-between px-5 py-4 z-10">
                    <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${platform.bg} ${platform.text}`}>
                            {platform.label}
                        </span>
                        <span className="flex items-center gap-1 bg-amber-50 text-amber-700 px-2.5 py-1 rounded-lg text-xs font-bold border border-amber-100">
                            <Flame className="w-3 h-3" />
                            {post.viralityScore}/100
                        </span>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 transition-colors" aria-label={tx('close')}>
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-5 space-y-5">
                    {/* Thumbnail + basic info */}
                    <div className="flex gap-4">
                        <div className="relative w-24 h-36 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0">
                            <Image src={post.thumbnail} alt={post.hookText} fill className="object-cover" />
                            <div className="absolute bottom-1 right-1 flex items-center gap-0.5 bg-black/70 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                                <Clock className="w-2 h-2" />{post.durationSeconds}s
                            </div>
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-brand-600 mb-1">{post.creatorUsername}</p>
                            <p className="text-base font-bold text-slate-900 leading-snug mb-2 line-clamp-3">
                                &ldquo;{post.hookText}&rdquo;
                            </p>
                            <p className="text-xs text-slate-500 line-clamp-2">{post.caption}</p>
                            <div className="flex gap-1.5 mt-2 flex-wrap">
                                <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-medium capitalize">{post.niche}</span>
                                <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-medium capitalize">{post.contentCategory}</span>
                            </div>
                        </div>
                    </div>

                    {/* Stats row */}
                    <div className="grid grid-cols-5 gap-2">
                        {[
                            { icon: <Eye className="w-4 h-4 text-slate-400" />, label: tx('views'), value: formatNum(post.views) },
                            { icon: <Heart className="w-4 h-4 text-rose-400" />, label: tx('likes'), value: formatNum(post.likes) },
                            { icon: <MessageCircle className="w-4 h-4 text-blue-400" />, label: tx('comments'), value: formatNum(post.comments) },
                            { icon: <Share2 className="w-4 h-4 text-emerald-400" />, label: tx('shares'), value: formatNum(post.shares) },
                            { icon: <Bookmark className="w-4 h-4 text-purple-400" />, label: 'ER', value: `${post.engagementRate.toFixed(1)}%` },
                        ].map(({ icon, label, value }) => (
                            <div key={label} className="bg-slate-50 rounded-xl border border-slate-100 p-2 flex flex-col items-center">
                                {icon}
                                <span className="text-[10px] font-bold text-slate-700 mt-1">{value}</span>
                                <span className="text-[9px] text-slate-400">{label}</span>
                            </div>
                        ))}
                    </div>

                    {/* Pattern tags */}
                    <div>
                        <p className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-2">
                            <Tag className="w-3 h-3" /> {tx('pattern_tags')}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                            {post.patternTags.map(tag => (
                                <span key={tag} className="text-xs font-semibold bg-brand-50 text-brand-700 px-2.5 py-1 rounded-full border border-brand-100 capitalize">
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Hook Breakdown */}
                    <div className="bg-amber-50 rounded-2xl border border-amber-100 p-4">
                        <p className="text-xs font-black uppercase tracking-wider text-amber-600 flex items-center gap-1.5 mb-2">
                            <Zap className="w-3.5 h-3.5" /> {tx('hook_breakdown', { type: post.hookType })}
                        </p>
                        <p className="text-sm text-amber-900 leading-relaxed">{post.hookBreakdown}</p>
                    </div>

                    {/* Content Structure */}
                    <div className="bg-blue-50 rounded-2xl border border-blue-100 p-4">
                        <p className="text-xs font-black uppercase tracking-wider text-blue-600 flex items-center gap-1.5 mb-2">
                            <PlayCircle className="w-3.5 h-3.5" /> {tx('content_structure')}
                        </p>
                        <pre className="text-xs text-blue-900 leading-relaxed whitespace-pre-wrap font-sans">{post.contentStructure}</pre>
                    </div>

                    {/* Why it worked */}
                    <div className="bg-emerald-50 rounded-2xl border border-emerald-100 p-4">
                        <p className="text-xs font-black uppercase tracking-wider text-emerald-600 flex items-center gap-1.5 mb-2">
                            <Sparkles className="w-3.5 h-3.5" /> {tx('why_it_went_viral')}
                        </p>
                        <p className="text-sm text-emerald-900 leading-relaxed">{post.whyItWorked}</p>
                    </div>

                    {/* Retention drivers */}
                    <div>
                        <p className="text-xs font-black uppercase tracking-wider text-slate-400 mb-2">{tx('retention_drivers')}</p>
                        <ul className="space-y-1">
                            {post.retentionDrivers.map((d, i) => (
                                <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                                    <span className="w-1.5 h-1.5 bg-brand-400 rounded-full mt-1.5 flex-shrink-0" />
                                    {d}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Idea Generator */}
                    <div className="bg-gradient-to-br from-brand-50 to-purple-50 rounded-2xl border border-brand-100 p-4">
                        <p className="text-sm font-black text-slate-900 flex items-center gap-2 mb-1">
                            <Sparkles className="w-4 h-4 text-brand-500" />
                            {tx('generate_ideas_for_your_niche')}
                        </p>
                        <p className="text-xs text-slate-500 mb-3">{tx('adapt_this_viral_format_to_your')}</p>

                        <div className="flex gap-2 mb-3">
                            <input
                                type="text"
                                placeholder={tx('your_niche_e_g_fitness_cooking')}
                                value={niche}
                                onChange={e => setNiche(e.target.value)}
                                onKeyDown={e => { if (e.key === 'Enter') generateIdeas() }}
                                className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-400 bg-white"
                                maxLength={200}
                            />
                            <button
                                onClick={generateIdeas}
                                disabled={loading || !niche.trim()}
                                className="px-4 py-2 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white text-sm font-bold rounded-xl transition-colors"
                            >
                                {loading ? '...' : tx('generate')}
                            </button>
                        </div>

                        {ideasError && <p className="text-xs text-rose-600 mb-2">{ideasError}</p>}

                        {ideas && (
                            <div className="space-y-4 mt-4">
                                {/* Hook ideas */}
                                <div>
                                    <p className="text-xs font-black uppercase tracking-wider text-slate-500 mb-2">{tx('n5_hook_ideas')}</p>
                                    <ul className="space-y-2">
                                        {ideas.hooks.map((hook, i) => (
                                            <li key={i} className="flex items-start gap-2 bg-white rounded-xl border border-slate-100 p-3">
                                                <span className="w-5 h-5 bg-brand-100 text-brand-700 text-[10px] font-black rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</span>
                                                <p className="text-sm text-slate-800 flex-1 leading-snug">{hook}</p>
                                                <button
                                                    onClick={() => copyText(hook, i)}
                                                    className="flex-shrink-0 p-1 rounded text-slate-300 hover:text-brand-500 transition-colors"
                                                    aria-label={tx('copy_hook')}
                                                >
                                                    {copiedIdx === i ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                {/* Video ideas */}
                                <div>
                                    <p className="text-xs font-black uppercase tracking-wider text-slate-500 mb-2">{tx('n3_video_ideas')}</p>
                                    <ul className="space-y-2">
                                        {ideas.videoIdeas.map((idea, i) => (
                                            <li key={i} className="flex items-start gap-2 bg-white rounded-xl border border-slate-100 p-3">
                                                <span className="w-5 h-5 bg-purple-100 text-purple-700 text-[10px] font-black rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</span>
                                                <p className="text-sm text-slate-800 flex-1 leading-snug">{idea}</p>
                                                <button
                                                    onClick={() => copyText(idea, 100 + i)}
                                                    className="flex-shrink-0 p-1 rounded text-slate-300 hover:text-brand-500 transition-colors"
                                                    aria-label={tx('copy_idea')}
                                                >
                                                    {copiedIdx === 100 + i ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                {/* Adapted script */}
                                <div>
                                    <button
                                        onClick={() => setShowScript(s => !s)}
                                        className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-500 mb-2 hover:text-slate-700 transition-colors"
                                    >
                                        {tx('adapted_script_outline')}
                                        {showScript ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                                    </button>
                                    {showScript && (
                                        <div className="relative bg-white rounded-xl border border-slate-100 p-3">
                                            <pre className="text-xs text-slate-700 whitespace-pre-wrap font-sans leading-relaxed">{ideas.adaptedScript}</pre>
                                            <button
                                                onClick={() => copyText(ideas.adaptedScript, 999)}
                                                className="absolute top-2 right-2 p-1 rounded text-slate-300 hover:text-brand-500 transition-colors"
                                                aria-label={tx('copy_script')}
                                            >
                                                {copiedIdx === 999 ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Footer actions */}
                    <div className="flex items-center gap-3 pt-2">
                        <button
                            onClick={() => onSave(post)}
                            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm transition-colors ${saved ? 'bg-brand-600 text-white' : 'bg-brand-50 text-brand-700 hover:bg-brand-100 border border-brand-100'}`}
                        >
                            {saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                            {saved ? tx('saved') : tx('save_post')}
                        </button>
                        <a
                            href={post.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
                        >
                            <ExternalLink className="w-4 h-4" />
                            {tx('view_original')}
                        </a>
                    </div>
                </div>
            </div>
        </div>
    )
}

function ideasErrorMessage(tx: (key: string) => string, status?: number): string {
    if (status === 401) return tx('sign_in_to_generate_ideas')
    if (status === 429) return tx('not_enough_credits_upgrade_to_pro')
    return tx('failed_to_generate_ideas_please_try')
}
