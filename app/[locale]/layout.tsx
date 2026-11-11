import type { Metadata } from 'next'
import { DM_Mono, DM_Sans, Space_Grotesk } from 'next/font/google'
import { NextIntlClientProvider } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { LOCALES, LOCALE_TAGS, toLocale } from '@/lib/i18n/locales'
import { OrganizationJsonLd } from '@/components/JsonLd'
import { AnalyticsProvider } from '@/components/analytics-provider'
import SessionProvider from '@/components/SessionProvider'
import SurveyModal from '@/components/SurveyModal'
import ThemeProvider from '@/components/ThemeProvider'
import { ReviewWidget } from '@/components/ReviewWidget'
// import { Toaster } from 'react-hot-toast'
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore — @vercel/analytics v2 types not resolved via subpath exports
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import Script from 'next/script'
import { Toaster } from 'sonner'
import '../globals.css'

const displayFont = Space_Grotesk({ subsets: ['latin', 'latin-ext'], display: 'swap', variable: '--font-vh-display' })
const bodyFont = DM_Sans({ subsets: ['latin', 'latin-ext'], display: 'swap', variable: '--font-vh-body' })
const monoFont = DM_Mono({
    subsets: ['latin', 'latin-ext'],
    weight: ['400', '500'],
    display: 'swap',
    variable: '--font-vh-mono',
})
const fontVariables = [displayFont, bodyFont, monoFont].map(font => font.variable).join(' ')

const BASE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://viralhighlight.com').replace(/\/$/, '')

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await props.params
    const t = await getTranslations({ locale, namespace: 'seo' })
    return {
        title: {
            default: t('default_title'),
            template: '%s | ViralHighlight',
        },
        description: t('default_description'),
        metadataBase: new URL(BASE_URL),
        other: {
            'google-adsense-account': 'ca-pub-3265650064843635',
        },
        openGraph: {
            type: 'website',
            siteName: 'ViralHighlight',
        },
        twitter: {
            card: 'summary_large_image',
        },
    }
}

export function generateStaticParams() {
    return LOCALES.map(locale => ({ locale }))
}

export default async function LocaleLayout(props: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
    const params = await props.params

    const { locale } = params

    const { children } = props

    const validLocale = toLocale(locale)
    setRequestLocale(validLocale)
    const { loadMessages } = await import('@/lib/i18n/messages')
    const messages = await loadMessages(validLocale)

    return (
        <html lang={LOCALE_TAGS[validLocale]} className={fontVariables} suppressHydrationWarning>
            <body className={bodyFont.className}>
                <ThemeProvider>
                    <OrganizationJsonLd />
                    <SessionProvider>
                        <NextIntlClientProvider locale={validLocale} messages={messages}>
                            <SurveyModal />
                            <AnalyticsProvider>
                                {children}
                                <ReviewWidget />
                                <Toaster position="top-right" richColors />
                            </AnalyticsProvider>
                        </NextIntlClientProvider>
                    </SessionProvider>
                </ThemeProvider>
                <Analytics />
                <SpeedInsights />
                <Script async src="https://js.stripe.com/v3/" strategy="afterInteractive" />
                <Script
                    async
                    src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3265650064843635"
                    crossOrigin="anonymous"
                    strategy="lazyOnload"
                />
            </body>
        </html>
    )
}
