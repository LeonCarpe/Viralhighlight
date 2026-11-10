'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { DonateWidget } from './DonateWidget'

export function DonationBanner() {
    const t = useTranslations('donation')
    const [showWidget, setShowWidget] = useState(false)

    return (
        <>
            <div className="w-full bg-accent-500 px-[20%] py-1.5 flex items-center justify-between">
                <h3 className="font-bold text-xs text-zinc-900">{t('title')}</h3>
                <button
                    onClick={() => setShowWidget(true)}
                    className="btn rounded-sm bg-zinc-900 px-4 py-1 text-xs font-bold text-white hover:opacity-90 transition-opacity"
                >
                    {t('donate')}
                </button>
            </div>

            {showWidget && <DonateWidget onClose={() => setShowWidget(false)} />}
        </>
    )
}
