import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'
import { OrganizationJsonLd } from '@/components/JsonLd'
import { AnalyticsProvider } from '@/components/analytics-provider'
import { Toaster } from 'react-hot-toast'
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
            <body className={inter.className}>
                <OrganizationJsonLd />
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
                <Analytics />
            </body>
        </html>
    )
}
