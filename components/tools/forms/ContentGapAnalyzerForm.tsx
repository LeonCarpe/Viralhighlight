'use client'

import { useState } from 'react'
import { useLocale } from 'next-intl'
import { Target, Users, LayoutList } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function ContentGapAnalyzerForm({
    onSubmit,
    loading
}: {
    onSubmit: (data: Record<string, string>) => void
    loading: boolean
}) {
    const locale = useLocale()
    const [niche, setNiche] = useState('')
    const [targetAudience, setTargetAudience] = useState('')
    const [platform, setPlatform] = useState<'tiktok' | 'instagram' | 'youtube'>('tiktok')

    const canSubmit = niche.trim().length > 1

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!canSubmit) return
        onSubmit({
            niche: niche.trim(),
            target_audience: targetAudience.trim(),
            platform,
        })
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">

            {/* Core Niche Input */}
            <div>
                <label htmlFor="niche" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                    <Target className="h-3.5 w-3.5 text-slate-400" />
                    {locale === 'es' ? 'Tu Nicho Principal' : 'Your Main Niche'}
                    <span className="text-red-500">*</span>
                </label>
                <input
                    id="niche"
                    type="text"
                    value={niche}
                    onChange={e => setNiche(e.target.value)}
                    placeholder={locale === 'es' ? 'Ej: Finanzas personales, Fitness para principiantes...' : 'e.g. Personal finance, Beginner fitness...'}
                    required
                    autoComplete="off"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15 transition-all"
                />
            </div>

            {/* Target Audience */}
            <div>
                <label htmlFor="targetAudience" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                    <Users className="h-3.5 w-3.5 text-slate-400" />
                    {locale === 'es' ? 'Público Objetivo (Opcional)' : 'Target Audience (Optional)'}
                </label>
                <input
                    id="targetAudience"
                    type="text"
                    value={targetAudience}
                    onChange={e => setTargetAudience(e.target.value)}
                    placeholder={locale === 'es' ? 'Ej: Emprendedores, Madres jóvenes...' : 'e.g. Entrepreneurs, Young mothers...'}
                    autoComplete="off"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15 transition-all"
                />
            </div>

            {/* Platform Selection */}
            <div>
                <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                    <LayoutList className="h-3.5 w-3.5 text-slate-400" />
                    {locale === 'es' ? 'Plataforma para el Análisis' : 'Target Platform'}
                </label>
                <div className="grid grid-cols-3 gap-3">
                    <button
                        type="button"
                        onClick={() => setPlatform('tiktok')}
                        className={cn(
                            'rounded-lg border px-3 py-2.5 text-sm font-semibold transition-all hover:bg-slate-50',
                            platform === 'tiktok'
                                ? 'border-brand-600 bg-brand-50/50 text-brand-700 ring-1 ring-brand-600/20'
                                : 'border-slate-200 bg-white text-slate-600'
                        )}
                    >
                        TikTok
                    </button>
                    <button
                        type="button"
                        onClick={() => setPlatform('instagram')}
                        className={cn(
                            'rounded-lg border px-3 py-2.5 text-sm font-semibold transition-all hover:bg-slate-50',
                            platform === 'instagram'
                                ? 'border-brand-600 bg-brand-50/50 text-brand-700 ring-1 ring-brand-600/20'
                                : 'border-slate-200 bg-white text-slate-600'
                        )}
                    >
                        Instagram
                    </button>
                    <button
                        type="button"
                        onClick={() => setPlatform('youtube')}
                        className={cn(
                            'rounded-lg border px-3 py-2.5 text-sm font-semibold transition-all hover:bg-slate-50',
                            platform === 'youtube'
                                ? 'border-brand-600 bg-brand-50/50 text-brand-700 ring-1 ring-brand-600/20'
                                : 'border-slate-200 bg-white text-slate-600'
                        )}
                    >
                        YouTube
                    </button>
                </div>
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
                        {locale === 'es' ? 'Analizando Nicho...' : 'Analyzing Niche...'}
                    </>
                ) : locale === 'es' ? 'Encontrar Oportunidades 🔍' : 'Find Opportunities 🔍'}
            </button>
            <p className="text-center text-xs text-slate-400">
                {locale === 'es'
                    ? 'Descubre qué busca la gente y los demás creadores no están cubriendo.'
                    : 'Discover what people are searching for that other creators are ignoring.'}
            </p>
        </form>
    )
}
