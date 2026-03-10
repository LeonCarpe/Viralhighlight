'use client'

import { useState } from 'react'
import { useLocale } from 'next-intl'
import { Instagram, Youtube } from 'lucide-react'
import { cn } from '@/lib/utils'

export function ViralTrendDetectorForm({
    onSubmit,
    loading
}: {
    onSubmit: (data: Record<string, string>) => void
    loading: boolean
}) {
    const locale = useLocale()
    const [topic, setTopic] = useState('')
    const [platform, setPlatform] = useState('tiktok')

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!topic.trim()) return
        onSubmit({ topic: topic.trim(), platform })
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div>
                <label htmlFor="topic" className="mb-2 block text-sm font-semibold text-slate-900">
                    {locale === 'es' ? '¿Sobre qué creas contenido?' : 'What do you create content about?'}
                    <span className="ml-1 text-red-500">*</span>
                </label>
                <input
                    id="topic"
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder={locale === 'es' ? 'Ej: fitness, cocina, finanzas, gaming...' : 'e.g. fitness, cooking, finance, gaming...'}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/10 transition-all"
                    required
                />
            </div>

            <div>
                <label className="mb-2 block text-sm font-semibold text-slate-900">
                    {locale === 'es' ? 'Plataforma' : 'Platform'}
                </label>
                <div className="grid grid-cols-3 gap-3">
                    {[
                        {
                            id: 'tiktok', label: 'TikTok', activeClass: 'border-black bg-slate-100 text-black shadow-sm',
                            icon: <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 15.68a6.34 6.34 0 0 0 6.27 6.38 6.34 6.34 0 0 0 6.25-6.38V8.65a8.21 8.21 0 0 0 4.14 1.34V6.5a4.34 4.34 0 0 1-2.07-.81z" /></svg>
                        },
                        { id: 'instagram', label: 'Instagram', activeClass: 'border-brand-500 bg-brand-50 text-brand-700 shadow-sm', icon: <Instagram className="h-5 w-5" /> },
                        { id: 'youtube', label: 'YouTube', activeClass: 'border-red-500 bg-red-50 text-red-600 shadow-sm', icon: <Youtube className="h-5 w-5" /> },
                    ].map(p => (
                        <button key={p.id} type="button" onClick={() => setPlatform(p.id)}
                            className={cn("flex flex-col items-center gap-2 rounded-xl border p-3 text-sm font-medium transition-all",
                                platform === p.id ? p.activeClass : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                            )}>
                            {p.icon}<span>{p.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            <button
                type="submit"
                disabled={loading || !topic.trim()}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 p-4 text-sm font-bold text-white transition-all hover:bg-brand-700 focus:outline-none focus:ring-4 focus:ring-brand-500/20 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm active:scale-[0.98]"
            >
                {loading ? (
                    <><svg className="h-5 w-5 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
                        {locale === 'es' ? 'Detectando tendencias...' : 'Detecting trends...'}</>
                ) : (
                    locale === 'es' ? 'Detectar tendencias virales 🔥' : 'Detect viral trends 🔥'
                )}
            </button>
        </form>
    )
}
