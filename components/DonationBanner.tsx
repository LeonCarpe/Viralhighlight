'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { DonateWidget } from './DonateWidget'

export function DonationBanner() {
    const t = useTranslations('donation')
    const [showWidget, setShowWidget] = useState(false)

    return (
        <>
            <div className="w-full bg-brand-600 px-[20%] py-1.5 flex items-center justify-between">
                <h3 className="font-semibold text-sm text-white">{t('title')}</h3>
                <button
                    onClick={() => setShowWidget(true)}
                    className="btn rounded-lg bg-white px-4 py-1 text-xs text-brand-600 hover:bg-zinc-100 whitespace-nowrap flex-shrink-0"
                >
                    {t('donate')}
                </button>
            </div>

            {showWidget && <DonateWidget onClose={() => setShowWidget(false)} />}
        </>
    )
}
