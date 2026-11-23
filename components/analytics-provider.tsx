'use client'

import { useEffect, useState } from 'react'
import Script from 'next/script'
import { getConsent, onConsentChange } from '@/lib/consent/consent-store'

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
    const [canTrack, setCanTrack] = useState(false)

    useEffect(() => {
        const consent = getConsent()
        setCanTrack(consent === 'accepted')
        
        const unsubscribe = onConsentChange((state) => {
            setCanTrack(state === 'accepted')
            if (state === 'accepted' && window.gtag) {
                window.gtag('consent', 'update', { analytics_storage: 'granted' })
            }
        })
        return unsubscribe
    }, [])

    return (
        <>
            {GA_ID && canTrack && (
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
                            gtag('consent', 'default', { 'analytics_storage': 'denied' });
                            gtag('config', '${GA_ID}', { page_path: window.location.pathname });
                        `}
                    </Script>
                </>
            )}
            {children}
        </>
    )
}
