'use client'

import { useTranslations } from 'next-intl'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { BookmarkCheck, Bookmark, Trash2, ExternalLink, Library, ArrowRight, Eye, Heart, Share2 } from 'lucide-react'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { viralLibraryDB, type ScrapedVideo } from '@/lib/data/viral-library-db'
import PostDetailModal from '@/components/viral-library/PostDetailModal'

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

export default function SavedInspirationPage() {
    const tx = useTranslations('saved_inspiration_page')
    const t = useTranslations('saved_inspiration_home')
    const tCommon = useTranslations()
    const [savedIds, setSavedIds] = useState<Set<string>>(new Set())
    const [selectedPost, setSelectedPost] = useState<ScrapedVideo | null>(null)
    const [loading, setLoading] = useState(true)

    // Load saved IDs from API on mount
    useEffect(() => {
        fetch('/api/viral-library/saved')
            .then(r => r.json())
            .then(data => {
                const ids = (data.items ?? []).map((item: { item_id: string }) => item.item_id)
                setSavedIds(new Set(ids))
            })
            .catch(() => setSavedIds(new Set()))
            .finally(() => setLoading(false))
    }, [])

    const savedPosts = viralLibraryDB.filter(v => savedIds.has(v.id))

    async function unsave(id: string) {
        setSavedIds(prev => { const next = new Set(prev); next.delete(id); return next })
        await fetch('/api/viral-library/saved', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ itemId: id }),
        })
    }

    async function toggleSave(post: ScrapedVideo) {
        const isSaved = savedIds.has(post.id)
        setSavedIds(prev => {
            const next = new Set(prev)
            if (isSaved) next.delete(post.id)
            else next.add(post.id)
            return next
        })
        if (isSaved) {
            await fetch('/api/viral-library/saved', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ itemId: post.id }),
            })
        } else {
            await fetch('/api/viral-library/saved', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type: 'viral_post', itemId: post.id, data: post }),
            })
        }
    }

    return (
        <div className="min-h-screen bg-slate-50">
            <Navbar />

            {/* Header */}
            <div className="bg-white border-b border-slate-100">
                <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 bg-brand-100 rounded-2xl flex items-center justify-center">
                            <BookmarkCheck className="w-5 h-5 text-brand-600" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-extrabold text-slate-900">{t('title')}</h1>
                            <p className="text-sm text-slate-500">
                                {savedPosts.length === 0
                                    ? t('no_posts')
                                    : t('count_label', { count: savedPosts.length })}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <main className="mx-auto max-w-5xl px-4 sm:px-6 py-10">
                {loading ? (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {[1, 2, 3, 4, 5, 6].map(i => (
                            <div key={i} className="h-40 rounded-2xl bg-white border border-slate-100 animate-pulse" />
                        ))}
                    </div>
                ) : savedPosts.length === 0 ? (
                    <div className="text-center py-24 bg-white rounded-3xl border border-dashed border-slate-200 shadow-sm">
                        <div className="w-16 h-16 bg-slate-100 rounded-3xl flex items-center justify-center mx-auto mb-4">
                            <Bookmark className="w-8 h-8 text-slate-300" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 mb-2">{t('no_posts')}</h2>
                        <p className="text-slate-500 text-sm mb-8 max-w-sm mx-auto">
                            {t('empty_state_description')}
                        </p>
                        <Link
                            href="/viral-library"
                            className="inline-flex items-center gap-2 px-6 py-3 bg-brand-600 text-white font-bold rounded-xl hover:bg-brand-700 transition-colors"
                        >
                            <Library className="w-4 h-4" />
                            {t('browse_library_button')}
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                ) : (
                    <>
                        {/* Saved posts grid */}
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-8">
                            {savedPosts.map(post => {
                                const plt = PLATFORM_STYLES[post.platform]
                                return (
                                    <article
                                        key={post.id}
                                        className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden group hover:shadow-md transition-shadow"
                                    >
                                        <div
                                            className="p-4 cursor-pointer"
                                            onClick={() => setSelectedPost(post)}
                                        >
                                            <div className="flex items-center justify-between mb-3">
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${plt.bg} ${plt.text}`}>
                                                    {plt.label}
                                                </span>
                                                <span className="text-xs text-slate-400 capitalize">{post.contentCategory}</span>
                                            </div>

                                            <p className="text-sm font-bold text-slate-900 leading-snug line-clamp-2 mb-2">
                                                &ldquo;{post.hookText}&rdquo;
                                            </p>

                                            <p className="text-xs text-slate-500 mb-3">{post.creatorUsername} · {post.niche}</p>

                                            <div className="flex items-center gap-3 text-[11px] text-slate-500">
                                                <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{formatNum(post.views)}</span>
                                                <span className="flex items-center gap-1"><Heart className="w-3 h-3 text-rose-400" />{formatNum(post.likes)}</span>
                                                <span className="flex items-center gap-1"><Share2 className="w-3 h-3 text-emerald-400" />{formatNum(post.shares)}</span>
                                            </div>
                                        </div>

                                        <div className="border-t border-slate-50 px-4 py-2 flex items-center justify-between">
                                            <span className="text-[11px] font-bold text-amber-600">{tCommon('common.viral')} {post.viralityScore}/100</span>
                                            <div className="flex items-center gap-1">
                                                <a
                                                    href={post.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="p-1.5 rounded-lg text-slate-300 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                                                    aria-label={tx('open_original')}
                                                >
                                                    <ExternalLink className="w-3.5 h-3.5" />
                                                </a>
                                                <button
                                                    onClick={() => unsave(post.id)}
                                                    className="p-1.5 rounded-lg text-slate-300 hover:text-rose-500 hover:bg-rose-50 transition-colors"
                                                    aria-label={tx('remove_from_saved')}
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                )
                            })}
                        </div>

                        <div className="text-center">
                            <Link
                                href="/viral-library"
                                className="inline-flex items-center gap-2 px-6 py-3 bg-white text-brand-600 font-bold rounded-xl border border-brand-100 hover:bg-brand-50 transition-colors shadow-sm"
                            >
                                <Library className="w-4 h-4" />
                                {t('discover_more_button')}
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                    </>
                )}
            </main>

            <Footer />

            {selectedPost && (
                <PostDetailModal
                    post={selectedPost}
                    saved={savedIds.has(selectedPost.id)}
                    onSave={toggleSave}
                    onClose={() => setSelectedPost(null)}
                />
            )}
        </div>
    )
}
