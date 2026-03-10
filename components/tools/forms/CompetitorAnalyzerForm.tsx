'use client'

import { useState } from 'react'
import { useLocale } from 'next-intl'
import { Link2, Layers, AlertCircle, CheckCircle2, User, Users } from 'lucide-react'
import { cn } from '@/lib/utils'

// ─── Platform detection ───────────────────────────────────────────────────────

type PlatformInfo = {
    id: 'tiktok' | 'instagram' | 'youtube' | null
    username: string | null
    color: string
    label: string
    icon: React.ReactNode
}

const TikTokIcon = () => (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 15.68a6.34 6.34 0 0 0 6.27 6.38 6.34 6.34 0 0 0 6.25-6.38V8.65a8.21 8.21 0 0 0 4.14 1.34V6.5a4.34 4.34 0 0 1-2.07-.81z" />
    </svg>
)
const InstagramIcon = () => (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" /><circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
)
const YouTubeIcon = () => (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
)

function detectPlatform(url: string): PlatformInfo {
    const clean = url.trim().toLowerCase()
    const tiktokMatch = url.match(/tiktok\.com\/@?([\w.-]+)/i)
    const igMatch = url.match(/instagram\.com\/@?([\w.-]+)/i)
    const ytMatch = url.match(/(?:youtube\.com\/(?:@|channel\/|c\/|user\/))([\w.-]+)/i)
        ?? url.match(/youtu\.be\/(@[\w.-]+)/i)

    if (tiktokMatch) return { id: 'tiktok', username: tiktokMatch[1], color: 'border-black bg-black/5 text-black', label: 'TikTok', icon: <TikTokIcon /> }
    if (igMatch) return { id: 'instagram', username: igMatch[1], color: 'border-pink-400 bg-pink-50 text-pink-700', label: 'Instagram', icon: <InstagramIcon /> }
    if (ytMatch) return { id: 'youtube', username: ytMatch[1], color: 'border-red-400 bg-red-50 text-red-600', label: 'YouTube', icon: <YouTubeIcon /> }
    return { id: null, username: null, color: 'border-slate-200 bg-slate-50 text-slate-500', label: '', icon: null }
}

function isValidProfileUrl(url: string): boolean {
    return /tiktok\.com/i.test(url) || /instagram\.com/i.test(url) || /youtube\.com|youtu\.be/i.test(url)
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function CompetitorAnalyzerForm({
    onSubmit,
    loading
}: {
    onSubmit: (data: Record<string, string>) => void
    loading: boolean
}) {
    const locale = useLocale()
    const [yourUrl, setYourUrl] = useState('')
    const [competitorUrl, setCompetitorUrl] = useState('')
    const [niche, setNiche] = useState('')

    const yourPlatform = detectPlatform(yourUrl)
    const competitorPlatform = detectPlatform(competitorUrl)

    const yourUrlTouched = yourUrl.length > 5
    const competitorUrlTouched = competitorUrl.length > 5
    const yourUrlValid = isValidProfileUrl(yourUrl)
    const competitorUrlValid = isValidProfileUrl(competitorUrl)

    // We prefer if both URLs belong to the same platform for comparison
    const samePlatform = (yourPlatform.id && competitorPlatform.id) && (yourPlatform.id === competitorPlatform.id)

    const canSubmit = yourUrlValid && competitorUrlValid

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!canSubmit) return
        onSubmit({
            your_url: yourUrl.trim(),
            competitor_url: competitorUrl.trim(),
            // Pass the primary platform. If mixed, default to your platform.
            platform: yourPlatform.id || competitorPlatform.id || 'tiktok',
            niche: niche.trim(),
        })
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">

            {/* Split Grid for URLs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Your URL Input */}
                <div>
                    <label htmlFor="your-url" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                        <User className="h-3.5 w-3.5 text-slate-400" />
                        {locale === 'es' ? 'Tu Perfil' : 'Your Profile'}
                        <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                        <input
                            id="your-url"
                            type="url"
                            value={yourUrl}
                            onChange={e => setYourUrl(e.target.value)}
                            placeholder="https://www.instagram.com/tu_cuenta"
                            required
                            autoComplete="off"
                            className={cn(
                                'w-full rounded-lg border px-3 py-2.5 pr-10 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all',
                                yourUrlTouched && !yourUrlValid
                                    ? 'border-red-300 focus:border-red-400 focus:ring-red-500/15'
                                    : yourUrlValid
                                        ? 'border-green-300 focus:border-green-400 focus:ring-green-500/15'
                                        : 'border-slate-200 focus:border-brand-500 focus:ring-brand-500/15'
                            )}
                        />
                        {yourUrlTouched && (
                            <span className="absolute right-3 top-1/2 -translate-y-1/2">
                                {yourUrlValid
                                    ? <CheckCircle2 className="h-4 w-4 text-green-500" />
                                    : <AlertCircle className="h-4 w-4 text-red-400" />
                                }
                            </span>
                        )}
                    </div>
                </div>

                {/* Competitor URL Input */}
                <div>
                    <label htmlFor="competitor-url" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                        <Users className="h-3.5 w-3.5 text-slate-400" />
                        {locale === 'es' ? 'Perfil del Competidor' : 'Competitor Profile'}
                        <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                        <input
                            id="competitor-url"
                            type="url"
                            value={competitorUrl}
                            onChange={e => setCompetitorUrl(e.target.value)}
                            placeholder="https://www.instagram.com/competencia"
                            required
                            autoComplete="off"
                            className={cn(
                                'w-full rounded-lg border px-3 py-2.5 pr-10 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all',
                                competitorUrlTouched && !competitorUrlValid
                                    ? 'border-red-300 focus:border-red-400 focus:ring-red-500/15'
                                    : competitorUrlValid
                                        ? 'border-green-300 focus:border-green-400 focus:ring-green-500/15'
                                        : 'border-slate-200 focus:border-brand-500 focus:ring-brand-500/15'
                            )}
                        />
                        {competitorUrlTouched && (
                            <span className="absolute right-3 top-1/2 -translate-y-1/2">
                                {competitorUrlValid
                                    ? <CheckCircle2 className="h-4 w-4 text-green-500" />
                                    : <AlertCircle className="h-4 w-4 text-red-400" />
                                }
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {/* Platform detection feedback */}
            {canSubmit && (
                <div className="flex justify-center -mt-3">
                    {samePlatform ? (
                        <div className={cn('inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold', yourPlatform.color)}>
                            {yourPlatform.icon}
                            {locale === 'es' ? `Comparación detectada en ${yourPlatform.label}` : `${yourPlatform.label} Comparison Detected`}
                        </div>
                    ) : (
                        <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
                            <AlertCircle className="h-3.5 w-3.5" />
                            {locale === 'es' ? 'Precaución: Plataformas diferentes (recomendamos comparar la misma)' : 'Warning: Different platforms (we recommend comparing the same)'}
                        </div>
                    )}
                </div>
            )}

            {/* Niche (optional) */}
            <div>
                <label htmlFor="niche" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                    <Layers className="h-3.5 w-3.5 text-slate-400" />
                    {locale === 'es' ? 'Nicho (opcional)' : 'Niche (optional)'}
                </label>
                <input
                    id="niche"
                    type="text"
                    value={niche}
                    onChange={e => setNiche(e.target.value)}
                    placeholder={locale === 'es' ? 'Ej: fitness, moda, comedia...' : 'e.g. fitness, beauty, comedy...'}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15 transition-all"
                />
            </div>

            <button
                type="submit"
                disabled={loading || !canSubmit}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 p-4 text-sm font-bold text-white transition-all hover:bg-brand-700 focus:outline-none focus:ring-4 focus:ring-brand-500/20 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm active:scale-[0.98]"
            >
                {loading ? (
                    <>
                        <svg className="h-5 w-5 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        {locale === 'es' ? 'Analizando Competidor...' : 'Analyzing Competitor...'}
                    </>
                ) : locale === 'es' ? 'Comparar Perfiles ⚔️' : 'Compare Profiles ⚔️'}
            </button>

            <p className="text-center text-xs text-slate-400">
                {locale === 'es'
                    ? 'Compara 2 perfiles para encontrar gaps de contenido y robar alcance.'
                    : 'Compare 2 profiles to find content gaps and steal reach.'}
            </p>
        </form>
    )
}
