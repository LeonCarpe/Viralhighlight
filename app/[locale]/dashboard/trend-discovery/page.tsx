export const revalidate = 3600

import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import TrendDiscoveryClient from '@/components/trend-engine/TrendDiscoveryClient'
import { getLocalizedTrendReport } from '@/lib/trend-engine/demo-data'
import { LOCALE_TAGS, toLocale } from '@/lib/i18n/locales'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { TrendingUp } from 'lucide-react'

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await props.params
    const t = await getTranslations({ locale, namespace: 'trend_discovery' })
    return { title: t('meta_title'), description: t('meta_description') }
}

export default async function TrendDiscoveryPage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params;
    const { locale } = params
    setRequestLocale(locale)
    const report = await getLocalizedTrendReport(toLocale(locale))
    const t = await getTranslations('trend_discovery')

    return (
        <div className="min-h-screen bg-slate-50">
            <Navbar />

            {/* Page Header */}
            <section className="bg-gradient-to-b from-slate-900 to-slate-800 text-white pt-16 pb-12 px-4 sm:px-6">
                <div className="mx-auto max-w-4xl text-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase tracking-wider border border-emerald-500/30 mb-4">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                        </span>
                        {t('badge')}
                    </div>
                    <div className="flex items-center justify-center gap-3 mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-brand-500 rounded-2xl flex items-center justify-center shadow-lg">
                            <TrendingUp className="w-6 h-6 text-white" />
                        </div>
                        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
                            {t('title')}
                        </h1>
                    </div>
                    <p className="text-lg text-slate-300 max-w-2xl mx-auto">
                        {t('subtitle')}
                    </p>
                    <p className="mt-3 text-xs text-slate-400">
                        {t('last_analyzed')} {new Date(report.analyzedAt).toLocaleDateString(LOCALE_TAGS[toLocale(locale)], { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </p>
                </div>
            </section>

            {/* Main Client Component */}
            <TrendDiscoveryClient report={report} />

            <Footer />
        </div>
    )
}
