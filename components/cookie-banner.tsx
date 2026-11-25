'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import {
    setConsent,
    getConsent,
    acceptAll,
    rejectAll,
    onConsentChange,
    type ConsentPreferences,
} from '@/lib/consent/consent-store'
import { X } from 'lucide-react'

export function CookieBanner() {
    const t = useTranslations('cookie')
    const [prefs, setLocalPrefs] = useState<ConsentPreferences | null>(null)
    const [showCustomize, setShowCustomize] = useState(false)

    useEffect(() => {
        setLocalPrefs(getConsent())
        return onConsentChange(updated => setLocalPrefs(updated))
    }, [])

    if (!prefs || prefs.state !== 'pending') return null

    return (
        <>
            <div className="fixed bottom-0 left-0 right-0 z-50 bg-zinc-900 text-white p-4 md:p-6 border-t border-zinc-800">
                <div className="relative max-w-6xl mx-auto">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <p className="flex-1 text-sm md:text-base pr-8 md:pr-0">{t('banner_description')}</p>
                        <div className="grid grid-cols-3 md:flex gap-2 flex-shrink-0">
                            <button
                                onClick={() => rejectAll()}
                                className="px-3 md:px-4 py-2 rounded border border-zinc-700 hover:bg-zinc-800 text-sm font-medium whitespace-nowrap transition-colors"
                            >
                                {t('reject')}
                            </button>
                            <button
                                onClick={() => setShowCustomize(true)}
                                className="px-3 md:px-4 py-2 rounded border border-zinc-700 hover:bg-zinc-800 text-sm font-medium whitespace-nowrap transition-colors"
                            >
                                {t('customize')}
                            </button>
                            <button
                                onClick={() => acceptAll()}
                                className="px-3 md:px-4 py-2 rounded bg-zinc-100 text-zinc-900 hover:bg-white text-sm font-medium whitespace-nowrap transition-colors"
                            >
                                {t('accept_all')}
                            </button>
                        </div>
                    </div>
                    <button
                        onClick={() => rejectAll()}
                        className="absolute -top-2 -right-2 md:-top-1 md:-right-1 p-1 hover:bg-zinc-800 rounded transition-colors"
                        aria-label={t('close')}
                    >
                        <X size={20} />
                    </button>
                </div>
            </div>

            {showCustomize && <CustomizeModal onClose={() => setShowCustomize(false)} initial={prefs} />}
        </>
    )
}

function CustomizeModal({ onClose, initial }: { onClose: () => void; initial: ConsentPreferences }) {
    const t = useTranslations('cookie')
    const [analytics, setAnalytics] = useState(initial.analytics)
    const [marketing, setMarketing] = useState(initial.marketing)

    const handleSave = () => {
        setConsent({ state: 'customized', analytics, marketing, functional: true })
        onClose()
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div className="bg-zinc-900 text-white rounded-lg shadow-xl max-w-sm w-full p-6 border border-zinc-800">
                <h2 className="font-semibold text-lg mb-4">{t('preferences_title')}</h2>

                <div className="space-y-3">
                    <div className="p-3 border border-zinc-700 rounded opacity-60">
                        <div className="flex items-center gap-3">
                            <input type="checkbox" checked disabled className="w-4 h-4" />
                            <div>
                                <div className="font-medium text-sm">{t('essential')}</div>
                                <div className="text-xs text-zinc-400">{t('essential_desc')}</div>
                            </div>
                        </div>
                    </div>

                    <label className="flex items-center gap-3 p-3 border border-zinc-700 rounded cursor-pointer hover:bg-zinc-800 transition-colors">
                        <input
                            type="checkbox"
                            checked={analytics}
                            onChange={e => setAnalytics(e.target.checked)}
                            className="w-4 h-4"
                        />
                        <div>
                            <div className="font-medium text-sm">{t('analytics')}</div>
                            <div className="text-xs text-zinc-400">{t('analytics_desc')}</div>
                        </div>
                    </label>

                    <label className="flex items-center gap-3 p-3 border border-zinc-700 rounded cursor-pointer hover:bg-zinc-800 transition-colors">
                        <input
                            type="checkbox"
                            checked={marketing}
                            onChange={e => setMarketing(e.target.checked)}
                            className="w-4 h-4"
                        />
                        <div>
                            <div className="font-medium text-sm">{t('marketing')}</div>
                            <div className="text-xs text-zinc-400">{t('marketing_desc')}</div>
                        </div>
                    </label>
                </div>

                <div className="flex gap-2 mt-6">
                    <button
                        onClick={onClose}
                        className="flex-1 px-4 py-2 text-sm border border-zinc-700 rounded hover:bg-zinc-800 transition-colors"
                    >
                        {t('cancel')}
                    </button>
                    <button
                        onClick={handleSave}
                        className="flex-1 px-4 py-2 text-sm bg-zinc-100 text-zinc-900 rounded hover:bg-white font-medium transition-colors"
                    >
                        {t('save')}
                    </button>
                </div>
            </div>
        </div>
    )
}
