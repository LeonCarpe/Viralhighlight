'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { DonateWidget } from './DonateWidget'

export function DonationBanner() {
    const t = useTranslations('donation')
    const [showWidget, setShowWidget] = useState(false)

    return (
        <>
            <div className="w-full bg-gradient-to-r from-blue-50 to-purple-50 px-4 py-2 border-b border-blue-200 flex items-center justify-between gap-2">
                <div className="flex-1">
                    <h3 className="font-medium text-sm text-gray-900">{t('title')}</h3>
                </div>
                <button
                    onClick={() => setShowWidget(true)}
                    className="bg-blue-600 text-white px-4 py-1 text-sm rounded hover:bg-blue-700 transition whitespace-nowrap"
                >
                    {t('donate')}
                </button>
            </div>

            {showWidget && <DonateWidget onClose={() => setShowWidget(false)} />}
        </>
    )
}
