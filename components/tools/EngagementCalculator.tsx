'use client'

import { useState, useMemo } from 'react'
import { useLocale } from 'next-intl'
import { Instagram, Youtube, Users, Eye, Heart, MessageCircle, Share2, Activity } from 'lucide-react'
import { cn } from '@/lib/utils'

type Platform = 'instagram' | 'tiktok' | 'youtube'

export function EngagementCalculator() {
    const locale = useLocale()

    const [platform, setPlatform] = useState<Platform>('instagram')
    const [followers, setFollowers] = useState<string>('')
    const [views, setViews] = useState<string>('')
    const [likes, setLikes] = useState<string>('')
    const [comments, setComments] = useState<string>('')
    const [shares, setShares] = useState<string>('')

    // Safe number parsing
    const num = (val: string) => Math.max(0, parseInt(val.replace(/\D/g, ''), 10) || 0)

    const calculation = useMemo(() => {
        const valFollowers = num(followers)
        const valViews = num(views)
        const valLikes = num(likes)
        const valComments = num(comments)
        const valShares = num(shares)

        let rate = 0
        let isViewBased = platform === 'tiktok' || platform === 'youtube'

        // Instagram usually evaluates against Follower base, TikTok against View count
        if (platform === 'instagram') {
            if (valFollowers > 0) {
                // Insta true engagement
                rate = ((valLikes + valComments + valShares) / valFollowers) * 100
            }
        } else {
            if (valViews > 0) {
                // TikTok/YT true engagement
                rate = ((valLikes + valComments + valShares) / valViews) * 100
            } else if (valFollowers > 0) {
                // Fallback
                rate = ((valLikes + valComments + valShares) / valFollowers) * 100
                isViewBased = false
            }
        }

        // Cap cleanly
        if (rate > 100 && (valFollowers === 0 && valViews === 0)) rate = 0

        // Labels
        let label = { es: 'Necesita mejorar', en: 'Needs Improvement', color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200' }

        if (isViewBased) {
            // View based benchmarks (usually higher since views > followers logically)
            if (rate > 15) label = { es: '¡Viral!', en: 'Viral!', color: 'text-fuchsia-600', bg: 'bg-fuchsia-50', border: 'border-fuchsia-200' }
            else if (rate >= 8) label = { es: 'Excelente', en: 'Excellent', color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200' }
            else if (rate >= 4) label = { es: 'Bueno', en: 'Good', color: 'text-emerald-500', bg: 'bg-emerald-50', border: 'border-emerald-200' }
            else if (rate >= 2) label = { es: 'Promedio', en: 'Average', color: 'text-blue-500', bg: 'bg-blue-50', border: 'border-blue-200' }
        } else {
            // Follower based benchmarks
            if (rate > 6) label = { es: '¡Viral!', en: 'Viral!', color: 'text-fuchsia-600', bg: 'bg-fuchsia-50', border: 'border-fuchsia-200' }
            else if (rate >= 3.5) label = { es: 'Excelente', en: 'Excellent', color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200' }
            else if (rate >= 2) label = { es: 'Bueno', en: 'Good', color: 'text-emerald-500', bg: 'bg-emerald-50', border: 'border-emerald-200' }
            else if (rate >= 1) label = { es: 'Promedio', en: 'Average', color: 'text-blue-500', bg: 'bg-blue-50', border: 'border-blue-200' }
        }

        if (rate === 0 && valLikes === 0 && valComments === 0) {
            label = { es: 'Esperando datos...', en: 'Waiting for data...', color: 'text-slate-500', bg: 'bg-slate-50', border: 'border-slate-200' }
        }

        const totalEngagement = valLikes + valComments + valShares
        const isImpossible = isViewBased && valViews > 0 && totalEngagement > valViews

        return {
            rate: rate.toFixed(2),
            rawRate: rate,
            label,
            isViewBased,
            isImpossible,
        }
    }, [platform, followers, views, likes, comments, shares])

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

            {/* LEFT: Inputs */}
            <div className="lg:col-span-5 space-y-6 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-brand-500/5 rounded-bl-full -z-0"></div>
                <div className="relative z-10 space-y-6">
                    {/* Platform */}
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-900">
                            {locale === 'es' ? 'Elige la plataforma' : 'Select platform'}
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                            <button
                                onClick={() => setPlatform('instagram')}
                                className={cn(
                                    "flex flex-col items-center gap-1.5 rounded-xl border p-2.5 text-xs font-bold transition-all",
                                    platform === 'instagram'
                                        ? "border-brand-500 bg-brand-50 text-brand-700 shadow-sm"
                                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                                )}
                            >
                                <Instagram className="h-4 w-4" />
                                <span>IG</span>
                            </button>

                            <button
                                onClick={() => setPlatform('tiktok')}
                                className={cn(
                                    "flex flex-col items-center gap-1.5 rounded-xl border p-2.5 text-xs font-bold transition-all",
                                    platform === 'tiktok'
                                        ? "border-black bg-slate-100 text-black shadow-sm"
                                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                                )}
                            >
                                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 15.68a6.34 6.34 0 0 0 6.27 6.38 6.34 6.34 0 0 0 6.25-6.38V8.65a8.21 8.21 0 0 0 4.14 1.34V6.5a4.34 4.34 0 0 1-2.07-.81z" />
                                </svg>
                                <span>TikTok</span>
                            </button>

                            <button
                                onClick={() => setPlatform('youtube')}
                                className={cn(
                                    "flex flex-col items-center gap-1.5 rounded-xl border p-2.5 text-xs font-bold transition-all",
                                    platform === 'youtube'
                                        ? "border-red-500 bg-red-50 text-red-600 shadow-sm"
                                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                                )}
                            >
                                <Youtube className="h-4 w-4" />
                                <span>YouTube</span>
                            </button>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {/* Base Metrics */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="calc-followers" className="mb-1 block text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                                    <Users className="w-3.5 h-3.5 text-slate-400" />
                                    {locale === 'es' ? 'Seguidores' : 'Followers'}
                                </label>
                                <input
                                    id="calc-followers"
                                    type="text" inputMode="numeric"
                                    value={followers}
                                    onChange={(e) => setFollowers(e.target.value)}
                                    placeholder="e.g. 5000"
                                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                                />
                            </div>
                            <div>
                                <label htmlFor="calc-views" className="mb-1 block text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                                    <Eye className="w-3.5 h-3.5 text-slate-400" />
                                    {locale === 'es' ? 'Visitas (Views)' : 'Views'}
                                </label>
                                <input
                                    id="calc-views"
                                    type="text" inputMode="numeric"
                                    value={views}
                                    onChange={(e) => setViews(e.target.value)}
                                    placeholder="e.g. 10000"
                                    className={cn(
                                        "w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 transition-all",
                                        platform !== 'instagram' ? "border-brand-300 bg-brand-50/30 focus:border-brand-500 focus:ring-brand-500/20" : "border-slate-200 focus:border-brand-500 focus:ring-brand-500/20"
                                    )}
                                />
                            </div>
                        </div>

                        {/* Engagement Metrics */}
                        <div className="pt-2 border-t border-slate-100">
                            <p className="mb-3 block text-xs font-bold text-slate-400 uppercase tracking-wider">
                                {locale === 'es' ? 'Métricas de Interacción' : 'Interaction Metrics'}
                            </p>

                            <div className="space-y-3">
                                <div className="flex items-center gap-3">
                                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-rose-50 flex items-center justify-center">
                                        <Heart className="w-4 h-4 text-rose-500" />
                                    </div>
                                    <input
                                        type="text" inputMode="numeric"
                                        aria-label="Likes"
                                        value={likes}
                                        onChange={(e) => setLikes(e.target.value)}
                                        placeholder={locale === 'es' ? 'Likes / Me Gusta' : 'Likes'}
                                        className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                                    />
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center">
                                        <MessageCircle className="w-4 h-4 text-blue-500" />
                                    </div>
                                    <input
                                        type="text" inputMode="numeric"
                                        aria-label={locale === 'es' ? 'Comentarios' : 'Comments'}
                                        value={comments}
                                        onChange={(e) => setComments(e.target.value)}
                                        placeholder={locale === 'es' ? 'Comentarios' : 'Comments'}
                                        className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                    />
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center">
                                        <Share2 className="w-4 h-4 text-indigo-500" />
                                    </div>
                                    <input
                                        type="text" inputMode="numeric"
                                        aria-label={locale === 'es' ? 'Compartidos / Guardados' : 'Shares / Saves'}
                                        value={shares}
                                        onChange={(e) => setShares(e.target.value)}
                                        placeholder={locale === 'es' ? 'Compartidos / Guardados' : 'Shares / Saves'}
                                        className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                                    />
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            {/* RIGHT: Results Display */}
            <div className="lg:col-span-7 flex flex-col justify-center min-h-[400px]">
                <div className="relative bg-gradient-to-b from-slate-900 to-slate-800 rounded-3xl p-8 sm:p-12 shadow-xl overflow-hidden border border-slate-700 flex flex-col items-center justify-center text-center">

                    {/* Decorative glow */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[150%] h-[150%] opacity-20 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-brand-400 via-transparent to-transparent pointer-events-none"></div>

                    <div className="relative z-10 flex flex-col items-center">
                        <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mb-6 backdrop-blur-sm border border-white/10 shadow-inner">
                            <Activity className="w-8 h-8 text-brand-300" />
                        </div>

                        <h2 className="text-white/60 text-sm font-bold uppercase tracking-widest mb-2">
                            {locale === 'es' ? 'Tasa de Engagement' : 'Engagement Rate'}
                        </h2>

                        <div className="flex items-baseline gap-1 mb-6">
                            <span className="text-6xl sm:text-8xl font-black text-white tracking-tight drop-shadow-md tabular-nums">
                                {calculation.rate}
                            </span>
                            <span className="text-3xl sm:text-4xl font-bold text-brand-400">%</span>
                        </div>

                        <div className={cn(
                            "px-5 py-2 rounded-full border shadow-sm flex items-center gap-2",
                            calculation.label.bg,
                            calculation.label.border,
                            calculation.label.color
                        )}>
                            <div className="w-2 h-2 rounded-full bg-current animate-pulse"></div>
                            <span className="font-bold text-sm tracking-wide">
                                {locale === 'es' ? calculation.label.es : calculation.label.en}
                            </span>
                        </div>

                        {calculation.isImpossible && (
                            <div className="mt-6 flex items-center gap-2 rounded-xl border border-red-400/40 bg-red-500/20 px-4 py-2.5 text-sm font-semibold text-red-300">
                                ⚠️ {locale === 'es' ? 'Las interacciones no pueden superar las visualizaciones' : 'Interactions cannot exceed views'}
                            </div>
                        )}
                        <p className="text-sm text-slate-400 mt-6 max-w-sm">
                            {calculation.isViewBased
                                ? (locale === 'es' ? 'Calculado basado en visualizaciones. Las vistas determinan el éxito en algoritmos de For You / Shorts.' : 'Calculated against view count. Views determine success in For You / Shorts algorithms.')
                                : (locale === 'es' ? 'Calculado basado en tus seguidores. Representa la lealtad promedio de tu audiencia base.' : 'Calculated against follower base. Represents average loyalty of your core audience.')
                            }
                        </p>
                    </div>
                </div>
            </div>

        </div>
    )
}
