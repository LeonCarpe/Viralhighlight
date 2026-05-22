import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, unstable_setRequestLocale } from 'next-intl/server'
import { OrganizationJsonLd } from '@/components/JsonLd'
import { AnalyticsProvider } from '@/components/analytics-provider'
import SessionProvider from '@/components/SessionProvider'
import SurveyModal from '@/components/SurveyModal'
import ThemeProvider from '@/components/ThemeProvider'
// import { Toaster } from 'react-hot-toast'
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore — @vercel/analytics v2 types not resolved via subpath exports
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import Script from 'next/script'
import { Toaster } from 'sonner'
import '../globals.css'

const inter = Inter({
    subsets: ['latin'],
    display: 'swap',
    variable: '--font-inter',
})

const BASE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://www.viralhighlight.com').replace(/\/$/, '')

export const metadata: Metadata = {
    title: {
        default: 'ViralHighlight — AI Tools for Social Media Creators',
        template: '%s | ViralHighlight',
    },
    description: 'Hook generators, hashtag tools, bio builders and more. Free AI-powered tools for TikTok, Instagram and YouTube creators.',
    metadataBase: new URL(BASE_URL),
    other: {
        'google-adsense-account': 'ca-pub-3265650064843635',
    },
    icons: {
        icon: [
            { url: '/icon.png', type: 'image/png' },
            { url: '/favicon.svg', type: 'image/svg+xml' },
        ],
        shortcut: '/favicon.svg',
        apple: '/icon.png',
    },
    openGraph: {
        type: 'website',
        siteName: 'ViralHighlight',
    },
    twitter: {
        card: 'summary_large_image',
    },
}

export function generateStaticParams() {
    return [{ locale: 'en' }, { locale: 'es' }]
}

export default async function LocaleLayout({
    children,
    params: { locale },
}: {
    children: React.ReactNode
    params: { locale: string }
}) {
    unstable_setRequestLocale(locale)
    const messages = await getMessages()

    return (
        <html lang={locale} className={inter.variable} suppressHydrationWarning>
            <body className={inter.className}>
                <ThemeProvider>
                <OrganizationJsonLd />
                <SessionProvider>
                    <SurveyModal />
                    <NextIntlClientProvider messages={messages}>
                        <AnalyticsProvider>
                            {children}
                            <Toaster position="top-right" richColors />
                        </AnalyticsProvider>
                    </NextIntlClientProvider>
                </SessionProvider>
                </ThemeProvider>
                <Analytics />
                <SpeedInsights />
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
