'use client'

import { useState, useEffect } from 'react'
import { useTranslations, useLocale } from 'next-intl'
import { Instagram, Youtube, HelpCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function BestPostingTimeForm({
    onSubmit,
    loading
}: {
    onSubmit: (data: Record<string, any>) => void
    loading: boolean
}) {
    const t = useTranslations('tool_page.form')
    const locale = useLocale()

    const [topic, setTopic] = useState('')
    const [platform, setPlatform] = useState('instagram')
    const [timezone, setTimezone] = useState('')

    // Extract timezone automatically on client mount
    useEffect(() => {
        try {
            const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
            setTimezone(tz)
        } catch (e) {
            setTimezone('UTC')
        }
    }, [])

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!topic.trim()) return

        onSubmit({
            topic: topic.trim(),
            platform,
            timezone
        })
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Input: Niche */}
            <div>
                <label htmlFor="topic" className="mb-2 block text-sm font-semibold text-slate-900">
                    {t('niche_label')}
                    <span className="ml-1 text-red-500">*</span>
                </label>
                <div className="relative">
                    <input
                        id="topic"
                        type="text"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder={t('niche_placeholder')}
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 transition-all placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/10"
                        required
                    />
                </div>
            </div>

            {/* Input: Platform */}
            <div>
                <label className="mb-2 block text-sm font-semibold text-slate-900">
                    {t('platform_label')}
                </label>
                <div className="grid grid-cols-3 gap-3">
                    <button
                        type="button"
                        onClick={() => setPlatform('instagram')}
                        className={cn(
                            "flex flex-col items-center gap-2 rounded-xl border p-3 text-sm font-medium transition-all",
                            platform === 'instagram'
                                ? "border-brand-500 bg-brand-50 text-brand-700 shadow-sm"
                                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                        )}
                    >
                        <Instagram className="h-5 w-5" />
                        <span>Instagram</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setPlatform('tiktok')}
                        className={cn(
                            "flex flex-col items-center gap-2 rounded-xl border p-3 text-sm font-medium transition-all",
                            platform === 'tiktok'
                                ? "border-black bg-slate-100 text-black shadow-sm"
                                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                        )}
                    >
                        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 15.68a6.34 6.34 0 0 0 6.27 6.38 6.34 6.34 0 0 0 6.25-6.38V8.65a8.21 8.21 0 0 0 4.14 1.34V6.5a4.34 4.34 0 0 1-2.07-.81z" />
                        </svg>
                        <span>TikTok</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setPlatform('youtube')}
                        className={cn(
                            "flex flex-col items-center gap-2 rounded-xl border p-3 text-sm font-medium transition-all",
                            platform === 'youtube'
                                ? "border-red-500 bg-red-50 text-red-600 shadow-sm"
                                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                        )}
                    >
                        <Youtube className="h-5 w-5" />
                        <span>YouTube</span>
                    </button>
                </div>
            </div>

            {/* Read-only Timezone display */}
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 flex items-start gap-3">
                <HelpCircle className="w-5 h-5 text-slate-400 mt-0.5" />
                <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-700">
                        {t('timezone_detected')}
                    </p>
                    <p className="text-sm text-slate-500 mt-0.5">
                        {timezone || (locale === 'es' ? 'Detectando...' : 'Detecting...')}
                    </p>
                    <p className="text-xs text-slate-400 mt-2">
                        {t('timezone_explanation')}
                    </p>
                </div>
            </div>

            <button
                type="submit"
                disabled={loading || !topic.trim() || !timezone}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 p-4 text-sm font-bold text-white transition-all hover:bg-brand-700 focus:outline-none focus:ring-4 focus:ring-brand-500/20 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(23,37,84,0.1)] hover:shadow-[0_0_25px_rgba(23,37,84,0.2)] active:scale-[0.98]"
            >
                {loading ? (
                    <>
                        <svg className="h-5 w-5 animate-spin text-white" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        {t('generating')}
                    </>
                ) : (
                    t('discover_time_button')
                )}
            </button>
        </form>
    )
}
