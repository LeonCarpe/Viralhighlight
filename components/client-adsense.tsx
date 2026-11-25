'use client'

import { useEffect, useState } from 'react'
import Script from 'next/script'
import { getConsent, onConsentChange } from '@/lib/consent/consent-store'

const ADSENSE_CLIENT_ID = 'ca-pub-3265650064843635'

export function ClientAdsense() {
    const [canAdvertise, setCanAdvertise] = useState(false)

    useEffect(() => {
        setCanAdvertise(getConsent().marketing)
        return onConsentChange(prefs => setCanAdvertise(prefs.marketing))
    }, [])

    if (!canAdvertise) return null

    return (
        <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`}
            crossOrigin="anonymous"
            strategy="lazyOnload"
        />
    )
}
