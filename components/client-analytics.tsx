'use client'

import { useEffect, useState } from 'react'
import { getConsent, onConsentChange } from '@/lib/consent/consent-store'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'

export function ClientAnalytics() {
    const [canTrack, setCanTrack] = useState(false)

    useEffect(() => {
        const consent = getConsent()
        setCanTrack(consent.analytics)

        const unsubscribe = onConsentChange(prefs => {
            setCanTrack(prefs.analytics)
        })
        return unsubscribe
    }, [])

    if (!canTrack) return null

    return (
        <>
            <Analytics />
            <SpeedInsights />
        </>
    )
}
