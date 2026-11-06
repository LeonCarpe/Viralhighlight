'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { DonateWidget } from './DonateWidget'

export function DonationBanner() {
    const t = useTranslations('donation')
    const [showWidget, setShowWidget] = useState(false)

    return (
        <>
            <div className="w-full bg-gray-400 px-4 py-3 border-t border-gray-500 border-b border-gray-500 flex items-center">
                <h3 className="font-semibold text-sm text-accent-500 flex-1">Support ViralHighlight</h3>
                <button
                    onClick={() => setShowWidget(true)}
                    className="bg-accent-500 text-white px-6 py-2 text-sm rounded-lg hover:bg-accent-600 transition whitespace-nowrap font-semibold flex-shrink-0"
                >
                    Donate
                </button>
            </div>

            {showWidget && <DonateWidget onClose={() => setShowWidget(false)} />}
        </>
    )
}
