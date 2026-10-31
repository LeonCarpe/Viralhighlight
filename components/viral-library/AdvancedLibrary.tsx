'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { viralLibraryDB } from '@/lib/data/viral-library-db'
import { Search, Flame, PlayCircle, Eye, MessageCircle, Heart, Share2, Filter } from 'lucide-react'

export default function AdvancedLibrary() {
    const tx = useTranslations('viral_library.advanced')
    const [search, setSearch] = useState('')
    const [filterPlatform, setFilterPlatform] = useState('all')
    const [filterNiche, setFilterNiche] = useState('all')

    const filteredData = viralLibraryDB.filter(video => {
        const matchesSearch = video.hookText.toLowerCase().includes(search.toLowerCase()) || video.niche.toLowerCase().includes(search.toLowerCase())
        const matchesPlatform = filterPlatform === 'all' || video.platform === filterPlatform
        const matchesNiche = filterNiche === 'all' || video.niche === filterNiche
        return matchesSearch && matchesPlatform && matchesNiche
    })

    const niches = Array.from(new Set(viralLibraryDB.map(v => v.niche)))

    return (
        <div className="my-16">
            <div className="flex flex-col md:flex-row gap-4 justify-between items-center mb-10">
                <div className="relative w-full md:w-96">
                    <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
                    <input
                        type="text"
                        placeholder={tx('search_hooks_niches_trends')}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all"
                    />
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                    <div className="relative flex-grow md:flex-grow-0">
                        <Filter className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                        <select
                            className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 shadow-sm focus:ring-2 focus:ring-brand-500 appearance-none"
                            value={filterPlatform}
                            onChange={(e) => setFilterPlatform(e.target.value)}
                        >
                            <option value="all">{tx('all_platforms')}</option>
                            <option value="tiktok">TikTok</option>
                            <option value="instagram">Instagram</option>
                            <option value="youtube">YouTube Shorts</option>
                        </select>
                    </div>

                    <select
                        className="w-full md:w-auto px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 shadow-sm focus:ring-2 focus:ring-brand-500 appearance-none"
                        value={filterNiche}
                        onChange={(e) => setFilterNiche(e.target.value)}
                    >
                        <option value="all">{tx('all_niches')}</option>
                        {niches.map(niche => (
                            <option key={niche} value={niche} className="capitalize">{niche}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                {filteredData.map(video => (
                    <div key={video.id} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow group">
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-2">
                                <span className={`px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider ${video.platform === 'tiktok' ? 'bg-black text-white' :
                                        video.platform === 'instagram' ? 'bg-gradient-to-tr from-pink-500 to-orange-400 text-white' :
                                            'bg-red-600 text-white'
                                    }`}>
                                    {video.platform}
                                </span>
                                <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md capitalize">
                                    {video.niche}
                                </span>
                            </div>
                            <div className="flex items-center gap-1 bg-amber-50 text-amber-700 px-2 py-1 rounded-lg text-xs font-bold">
                                <Flame className="w-3.5 h-3.5" />
                                {video.viralityScore}/100
                            </div>
                        </div>

                        <h3 className="text-lg font-bold text-slate-900 mb-3 leading-snug">
                            "{video.hookText}"
                        </h3>

                        <div className="grid grid-cols-4 gap-2 mb-6 p-3 bg-slate-50 rounded-xl border border-slate-100">
                            <div className="flex flex-col items-center justify-center p-1">
                                <Eye className="w-4 h-4 text-slate-400 mb-1" />
                                <span className="text-xs font-bold text-slate-700">{(video.views / 1000).toFixed(0)}k</span>
                            </div>
                            <div className="flex flex-col items-center justify-center p-1">
                                <Heart className="w-4 h-4 text-rose-400 mb-1" />
                                <span className="text-xs font-bold text-slate-700">{(video.likes / 1000).toFixed(0)}k</span>
                            </div>
                            <div className="flex flex-col items-center justify-center p-1">
                                <MessageCircle className="w-4 h-4 text-blue-400 mb-1" />
                                <span className="text-xs font-bold text-slate-700">{video.comments}</span>
                            </div>
                            <div className="flex flex-col items-center justify-center p-1">
                                <Share2 className="w-4 h-4 text-emerald-400 mb-1" />
                                <span className="text-xs font-bold text-slate-700">{(video.shares / 1000).toFixed(0)}k</span>
                            </div>
                        </div>

                        <div className="space-y-3 mb-6">
                            <div>
                                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">{tx('format_framework')}</span>
                                <p className="text-sm font-medium text-slate-700">{video.format} <span className="text-slate-300 mx-1">•</span> <span className="text-brand-600 capitalize">{video.hookType} hook</span></p>
                            </div>
                            <div>
                                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">{tx('retention_drivers')}</span>
                                <div className="flex flex-wrap gap-1.5">
                                    {video.retentionDrivers.map((driver, idx) => (
                                        <span key={idx} className="text-xs font-medium bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md border border-indigo-100">
                                            {driver}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                                <PlayCircle className="w-4 h-4" />
                                {tx('duration', { seconds: video.durationSeconds })}
                            </span>
                            <a
                                href={video.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1 group-hover:underline"
                            >
                                {tx('view_original_content')}
                            </a>
                        </div>
                    </div>
                ))}

                {filteredData.length === 0 && (
                    <div className="col-span-2 text-center py-20 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                        <Search className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                        <h3 className="text-lg font-bold text-slate-900">{tx('no_videos_found')}</h3>
                        <p className="text-slate-500 mt-1">{tx('try_adjusting_your_search_filters')}</p>
                    </div>
                )}
            </div>
        </div>
    )
}
