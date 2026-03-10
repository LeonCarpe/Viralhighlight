'use client'

import { useTranslations } from 'next-intl'

import { useState } from 'react'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { userVideoAnalysisDB } from '@/lib/analytics/user-videos-db'
import ComparisonMetrics from '@/components/dashboard/ComparisonMetrics'
import { BarChart3, Link as LinkIcon, Sparkles } from 'lucide-react'

export default function ComparisonPage() {
    const t = useTranslations('comparison')
    const [url, setUrl] = useState('')
    const [isAnalyzing, setIsAnalyzing] = useState(false)
    const [result, setResult] = useState<typeof userVideoAnalysisDB[0] | null>(null)

    const handleAnalyze = (e: React.FormEvent) => {
        e.preventDefault()
        if (!url) return

        setIsAnalyzing(true)
        // Simulate network API analysis latency
        setTimeout(() => {
            setResult(userVideoAnalysisDB[0]) // mock hitting our analysis DB
            setIsAnalyzing(false)
        }, 1500)
    }

    return (
        <div className="flex min-h-screen flex-col bg-slate-50">
            <Navbar />
            <main className="flex-grow">
                {/* Header Banner */}
                <div className="bg-brand-900 pt-20 pb-24 text-white">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="max-w-3xl">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-800/50 text-brand-200 text-xs font-bold uppercase tracking-wider mb-4 border border-brand-700/50">
                                <BarChart3 className="w-3.5 h-3.5" />
                                {t('badge')}
                            </div>
                            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white mb-4">
                                {t.rich('title', {
                                    highlight: (chunks) => <span className="text-brand-400">{chunks}</span>,
                                    viral_baselines: t('viral_baselines')
                                })}
                            </h1>
                            <p className="text-brand-100/80 text-lg">
                                {t('description')}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 -mt-12 mb-20">

                    {/* The Input Form */}
                    <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-200 mb-8">
                        <form onSubmit={handleAnalyze} className="relative">
                            <div className="flex flex-col md:flex-row gap-4">
                                <div className="relative flex-grow">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <LinkIcon className="h-5 w-5 text-slate-400" />
                                    </div>
                                    <input
                                        type="url"
                                        required
                                        className="block w-full pl-11 pr-4 py-4 bg-slate-50 border-slate-200 rounded-xl text-slate-900 focus:ring-brand-500 focus:border-brand-500 sm:text-sm transition-colors"
                                        placeholder={t('placeholder')}
                                        value={url}
                                        onChange={(e) => setUrl(e.target.value)}
                                        disabled={isAnalyzing}
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={isAnalyzing || !url}
                                    className="flex-shrink-0 bg-brand-600 hover:bg-brand-700 text-white px-8 py-4 rounded-xl font-bold text-sm transition-all focus:ring-4 focus:ring-brand-500/20 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {isAnalyzing ? (
                                        <>
                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                            {t('analyzing')}
                                        </>
                                    ) : (
                                        <>
                                            <Sparkles className="w-5 h-5" />
                                            {t('analyze_button')}
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Results Area */}
                    {result && (
                        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <ComparisonMetrics analysis={result} />
                        </div>
                    )}

                    {!result && !isAnalyzing && (
                        <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 border-dashed">
                            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-50 text-slate-400 mb-4">
                                <BarChart3 className="w-8 h-8" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-900">{t('waiting_title')}</h3>
                            <p className="text-slate-500 mt-2 max-w-md mx-auto">
                                {t('waiting_desc')}
                            </p>
                        </div>
                    )}
                </div>
            </main>
            <Footer />
        </div>
    )
}
