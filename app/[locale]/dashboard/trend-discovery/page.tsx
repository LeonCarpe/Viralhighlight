export const revalidate = 3600

import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import PageHero from '@/components/editorial/PageHero'
import TrendDiscoveryClient from '@/components/trend-engine/TrendDiscoveryClient'
import TrendingNowPanel from '@/components/trend-engine/TrendingNowPanel'
import { getLocalizedTrendReport } from '@/lib/trend-engine/demo-data'
import { LOCALE_TAGS, toLocale } from '@/lib/i18n/locales'
import { getTranslations, setRequestLocale } from 'next-intl/server'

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
        <div className="min-h-screen bg-[#f1eee7]">
            <Navbar />

            <PageHero
                dark
                eyebrow={t('badge')}
                title={t('title')}
                lede={t('subtitle')}
                image={{ src: '/img/crecimiento.png', width: 255, height: 183 }}
                stripLeft={<>{t('last_analyzed')} {new Date(report.analyzedAt).toLocaleDateString(LOCALE_TAGS[toLocale(locale)], { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</>}
                stripRight="TikTok · Instagram · YouTube"
            />

            <TrendingNowPanel locale={locale} />

            {/* Main Client Component */}
            <TrendDiscoveryClient report={report} />

            <Footer />
        </div>
    )
}
