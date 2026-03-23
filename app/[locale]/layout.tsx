import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'
import { OrganizationJsonLd } from '@/components/JsonLd'
import { AnalyticsProvider } from '@/components/analytics-provider'
import SessionProvider from '@/components/SessionProvider'
import { Toaster } from 'react-hot-toast'
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore — @vercel/analytics v2 types not resolved via subpath exports
import { Analytics } from '@vercel/analytics/next'
import '../globals.css'

const inter = Inter({
    subsets: ['latin'],
    display: 'swap',
    variable: '--font-inter',
})

export const metadata: Metadata = {
    title: {
        default: 'ViralHighlight — AI Tools for Social Media Creators',
        template: '%s | ViralHighlight',
    },
    description: 'Hook generators, hashtag tools, bio builders and more. Free AI-powered tools for TikTok, Instagram and YouTube creators.',
    metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://viralhighlight.com'),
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

export default async function LocaleLayout({
    children,
    params: { locale },
}: {
    children: React.ReactNode
    params: { locale: string }
}) {
    const messages = await getMessages()

    return (
        <html lang={locale} className={inter.variable}>
            {/* Remove any dark class injected by old next-themes localStorage */}
            {/* eslint-disable-next-line @next/next/no-sync-scripts */}
            <script dangerouslySetInnerHTML={{ __html: `try{document.documentElement.classList.remove('dark');localStorage.removeItem('theme')}catch(e){}` }} />
            <body className={inter.className}>
                <OrganizationJsonLd />
                <SessionProvider>
                    <NextIntlClientProvider messages={messages}>
                        <AnalyticsProvider>
                            {children}
                            <Toaster
                                position="top-right"
                                toastOptions={{
                                    duration: 4000,
                                    style: {
                                        background: '#1e293b',
                                        color: '#fff',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                    },
                                }}
                            />
                        </AnalyticsProvider>
                    </NextIntlClientProvider>
                </SessionProvider>
                <Analytics />
            </body>
        </html>
    )
}
