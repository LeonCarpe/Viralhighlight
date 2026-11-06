'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { DonateWidget } from './DonateWidget'

export function DonationBanner() {
    const t = useTranslations('donation')
    const [showWidget, setShowWidget] = useState(false)

    return (
        <>
            <div className="w-full bg-gray-200 px-4 py-3 border-t border-gray-300 border-b border-gray-300 flex items-center justify-between gap-2">
                <div className="flex-1">
                    <h3 className="font-semibold text-sm text-gray-900">{t('title')}</h3>
                </div>
                <button
                    onClick={() => setShowWidget(true)}
                    className="bg-brand-600 text-white px-4 py-1 text-sm rounded hover:bg-brand-700 transition whitespace-nowrap"
                >
                    {t('donate')}
                </button>
            </div>

            {showWidget && <DonateWidget onClose={() => setShowWidget(false)} />}
        </>
    )
}
