'use client'

import { useState } from 'react'
import { useTranslations, useLocale } from 'next-intl'
import { Loader2 } from 'lucide-react'

export default function VideoIdeasForm({
    onSubmit,
    loading,
}: {
    onSubmit: (data: Record<string, string>) => void
    loading: boolean
}) {
    const t = useTranslations('tool_page')
    const locale = useLocale()

    const [topic, setTopic] = useState('')
    const [platform, setPlatform] = useState('tiktok')
    const [tone, setTone] = useState('engaging')
    const [target, setTarget] = useState('')

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!topic.trim()) return
        onSubmit({ topic, platform, tone, target })
    }

    const tN = useTranslations('niches') // keep just in case of future use
    const tT = useTranslations('tones')

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Search Input */}
            <div>
                <label htmlFor="topic" className="block text-sm font-semibold text-slate-700 mb-2">
                    {locale === 'es' ? 'Nicho o tema del contenido' : 'Niche or content topic'}
                </label>
                <div className="relative">
                    <input
                        id="topic"
                        name="topic"
                        type="text"
                        value={topic}
                        onChange={e => setTopic(e.target.value)}
                        placeholder={
                            locale === 'es'
                                ? 'ej. coches deportivos, marketing digital, recetas veganas...'
                                : 'e.g. sports cars, digital marketing, vegan recipes...'
                        }
                        className="input-field shadow-sm"
                        required
                        disabled={loading}
                    />
                </div>
            </div>

            {/* Grid for settings */}
            <div className="grid gap-5 sm:grid-cols-2 bg-slate-50 p-5 rounded-2xl border border-slate-100">
                {/* Platform */}
                <div className="space-y-2">
                    <label htmlFor="platform" className="block text-sm font-semibold text-slate-700">
                        {t('platform_label')}
                    </label>
                    <div className="relative border border-slate-200 rounded-xl overflow-hidden shadow-sm focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20 transition-all bg-white hover:border-slate-300">
                        <select
                            id="platform"
                            name="platform"
                            value={platform}
                            onChange={e => setPlatform(e.target.value)}
                            className="w-full appearance-none bg-transparent px-4 py-3 text-sm font-medium text-slate-900 focus:outline-none cursor-pointer disabled:opacity-50"
                            disabled={loading}
                        >
                            <option value="tiktok">TikTok</option>
                            <option value="instagram">Instagram Reels</option>
                            <option value="youtube">YouTube Shorts</option>
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M19 9l-7 7-7-7"
                                ></path>
                            </svg>
                        </div>
                    </div>
                </div>

                {/* Tone/Format */}
                <div className="space-y-2">
                    <label htmlFor="tone" className="block text-sm font-semibold text-slate-700">
                        {locale === 'es' ? 'Formato / Estilo' : 'Format / Style'}
                    </label>
                    <div className="relative border border-slate-200 rounded-xl overflow-hidden shadow-sm focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20 transition-all bg-white hover:border-slate-300">
                        <select
                            id="tone"
                            name="tone"
                            value={tone}
                            onChange={e => setTone(e.target.value)}
                            className="w-full appearance-none bg-transparent px-4 py-3 text-sm font-medium text-slate-900 focus:outline-none cursor-pointer disabled:opacity-50"
                            disabled={loading}
                        >
                            <option value="educational">
                                {locale === 'es' ? 'Educativo / Valor' : 'Educational / Value'}
                            </option>
                            <option value="entertaining">{locale === 'es' ? 'Entretenimiento' : 'Entertaining'}</option>
                            <option value="controversial">
                                {locale === 'es' ? 'Polemica / Debate' : 'Controversial / Debate'}
                            </option>
                            <option value="storytelling">
                                {locale === 'es' ? 'Historia personal' : 'Storytelling'}
                            </option>
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M19 9l-7 7-7-7"
                                ></path>
                            </svg>
                        </div>
                    </div>
                </div>

                {/* Target Audience (Takes full width) */}
                <div className="space-y-2 sm:col-span-2">
                    <label htmlFor="target" className="block text-sm font-semibold text-slate-700">
                        {locale === 'es' ? 'Público objetivo' : 'Target audience'}{' '}
                        <span className="text-slate-400 font-normal">
                            {locale === 'es' ? '(Opcional)' : '(Optional)'}
                        </span>
                    </label>
                    <div className="relative">
                        <input
                            type="text"
                            id="target"
                            name="target"
                            value={target}
                            onChange={e => setTarget(e.target.value)}
                            placeholder={
                                locale === 'es'
                                    ? 'ej. principiantes, compradores, madres...'
                                    : 'e.g. beginners, buyers, moms...'
                            }
                            className="input-field shadow-sm bg-white"
                            disabled={loading}
                        />
                    </div>
                </div>
            </div>

            <button
                type="submit"
                disabled={loading || !topic.trim()}
                className="btn-primary w-full justify-center group relative overflow-hidden"
            >
                <span className="relative z-10 flex items-center gap-2">
                    {loading ? (
                        <>
                            <Loader2 className="h-5 w-5 animate-spin" />
                            {t('generating')}
                        </>
                    ) : (
                        <>
                            <span className="text-lg">✨</span>
                            {t('generate_button')}
                        </>
                    )}
                </span>
            </button>
        </form>
    )
}
