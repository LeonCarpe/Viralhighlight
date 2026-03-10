'use client'

import { useEffect } from 'react'
import Script from 'next/script'

const GA_ID = process.env.NEXT_PUBLIC_GA_ID

declare global {
    interface Window {
        gtag: (...args: unknown[]) => void
        dataLayer: unknown[]
    }
}

export function trackEvent(
    eventName: string,
    params?: Record<string, string | number | boolean>
) {
    if (typeof window !== 'undefined' && window.gtag) {
        window.gtag('event', eventName, params)
    }
}

export function AnalyticsProvider({ children }: { children: React.ReactNode }) {
    useEffect(() => {
        const consent = localStorage.getItem('cookie-consent')
        if (typeof window !== 'undefined' && window.gtag) {
            window.gtag('consent', 'update', {
                analytics_storage: consent === 'accepted' ? 'granted' : 'denied',
            })
        }
    }, [])

    return (
        <>
            {GA_ID && (
                <>
                    <Script
                        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
                        strategy="lazyOnload"
                    />
                    <Script id="google-analytics" strategy="lazyOnload">
                        {`
                            window.dataLayer = window.dataLayer || [];
                            function gtag(){dataLayer.push(arguments);}
                            gtag('js', new Date());
                            gtag('config', '${GA_ID}', { page_path: window.location.pathname });
                            gtag('consent', 'default', { 'analytics_storage': 'denied' });
                        `}
                    </Script>
                </>
            )}
            {children}
        </>
    )
}
