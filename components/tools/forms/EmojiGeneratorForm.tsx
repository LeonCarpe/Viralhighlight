'use client'

import { useState } from 'react'
import { useLocale } from 'next-intl'
import { Target, Sparkles } from 'lucide-react'

export function EmojiGeneratorForm({
    onSubmit,
    loading
}: {
    onSubmit: (data: Record<string, string>) => void
    loading: boolean
}) {
    const locale = useLocale()
    const [niche, setNiche] = useState('')
    const [style, setStyle] = useState('')

    const canSubmit = niche.trim().length > 1

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!canSubmit) return
        onSubmit({
            niche: niche.trim(),
            style: style.trim()
        })
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Niche */}
            <div>
                <label htmlFor="niche" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                    <Target className="h-3.5 w-3.5 text-slate-400" />
                    {locale === 'es' ? 'Nicho o Tema' : 'Niche or Topic'}
                    <span className="text-red-500">*</span>
                </label>
                <input
                    id="niche"
                    type="text"
                    value={niche}
                    onChange={e => setNiche(e.target.value)}
                    placeholder={locale === 'es' ? 'Ej: Fitness, Fotografía, Viajes...' : 'e.g. Fitness, Photography, Travel...'}
                    required
                    autoComplete="off"
                    maxLength={100}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/15 transition-all"
                />
            </div>

            {/* Style */}
            <div>
                <label htmlFor="style" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                    <Sparkles className="h-3.5 w-3.5 text-slate-400" />
                    {locale === 'es' ? 'Estilo o Vibe (Opcional)' : 'Style or Vibe (Optional)'}
                </label>
                <input
                    id="style"
                    type="text"
                    value={style}
                    onChange={e => setStyle(e.target.value)}
                    placeholder={locale === 'es' ? 'Ej: Aesthetic, corporativo, divertido...' : 'e.g. Aesthetic, corporate, funny...'}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/15 transition-all"
                />
            </div>

            <button
                type="submit"
                disabled={loading || !canSubmit}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 p-4 text-sm font-bold text-white transition-all hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-amber-500/20 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm active:scale-[0.98]"
            >
                {loading ? (
                    <>
                        <svg className="h-5 w-5 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        {locale === 'es' ? 'Buscando Emojis...' : 'Finding Emojis...'}
                    </>
                ) : locale === 'es' ? 'Generar Emojis ✨' : 'Generate Emojis ✨'}
            </button>
        </form>
    )
}
