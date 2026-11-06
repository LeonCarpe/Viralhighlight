'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { DonateWidget } from './DonateWidget'

export function DonationBanner() {
    const t = useTranslations('donation')
    const [showWidget, setShowWidget] = useState(false)

    return (
        <>
            <div className="flex items-center justify-center gap-4 bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-lg border border-blue-200">
                <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{t('title')}</h3>
                    <p className="text-sm text-gray-600">{t('description')}</p>
                </div>
                <button
                    onClick={() => setShowWidget(true)}
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition whitespace-nowrap"
                >
                    {t('donate')}
                </button>
            </div>

            {showWidget && <DonateWidget onClose={() => setShowWidget(false)} />}
        </>
    )
}
