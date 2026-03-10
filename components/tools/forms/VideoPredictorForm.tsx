'use client'

import { useState } from 'react'
import { useLocale } from 'next-intl'
import { FileText, Hash, Clock, AlignLeft } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function VideoPredictorForm({
    onSubmit,
    loading
}: {
    onSubmit: (data: Record<string, string>) => void
    loading: boolean
}) {
    const locale = useLocale()
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [hashtags, setHashtags] = useState('')
    const [length, setLength] = useState('15')
    const [platform, setPlatform] = useState<'tiktok' | 'instagram' | 'youtube'>('tiktok')

    const canSubmit = title.trim().length > 1

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!canSubmit) return
        onSubmit({
            title: title.trim(),
            description: description.trim(),
            hashtags: hashtags.trim(),
            length,
            platform,
        })
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">

            {/* Title / Hook Content */}
            <div>
                <label htmlFor="title" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                    <FileText className="h-3.5 w-3.5 text-slate-400" />
                    {locale === 'es' ? 'Título de texto en el vídeo (El Gancho)' : 'On-Screen Video Text (The Hook)'}
                    <span className="text-red-500">*</span>
                </label>
                <input
                    id="title"
                    type="text"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder={locale === 'es' ? 'Ej: "5 errores que estás cometiendo al grabar reels"' : 'e.g. "5 mistakes you are making when filming reels"'}
                    required
                    autoComplete="off"
                    maxLength={100}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15 transition-all"
                />
            </div>

            {/* Description */}
            <div>
                <label htmlFor="description" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                    <AlignLeft className="h-3.5 w-3.5 text-slate-400" />
                    {locale === 'es' ? 'Descripción del post (Opcional)' : 'Post Description (Optional)'}
                </label>
                <textarea
                    id="description"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder={locale === 'es' ? 'El texto que irá en la descripción abajo del todo...' : 'The caption text that goes at the bottom...'}
                    maxLength={300}
                    rows={3}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15 transition-all resize-none"
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Hashtags */}
                <div>
                    <label htmlFor="hashtags" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                        <Hash className="h-3.5 w-3.5 text-slate-400" />
                        {locale === 'es' ? 'Hashtags pensados' : 'Planned Hashtags'}
                    </label>
                    <input
                        id="hashtags"
                        type="text"
                        value={hashtags}
                        onChange={e => setHashtags(e.target.value)}
                        placeholder={locale === 'es' ? '#gym #fitness' : '#gym #fitness'}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15 transition-all"
                    />
                </div>

                {/* Length */}
                <div>
                    <label htmlFor="length" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {locale === 'es' ? 'Duración estimada (Segundos)' : 'Estimated Length (Seconds)'}
                    </label>
                    <input
                        id="length"
                        type="number"
                        min="1"
                        max="600"
                        value={length}
                        onChange={e => setLength(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15 transition-all"
                    />
                </div>
            </div>

            {/* Platform Logic */}
            <div>
                <label className="mb-2 block text-xs font-semibold text-slate-700">
                    {locale === 'es' ? 'Plataforma Objetivo' : 'Target Platform'}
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
                        {locale === 'es' ? 'Calculando Probabilidad...' : 'Calculating Probability...'}
                    </>
                ) : locale === 'es' ? 'Predecir Rendimiento 🎯' : 'Predict Performance 🎯'}
            </button>
        </form>
    )
}
