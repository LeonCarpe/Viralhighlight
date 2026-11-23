'use client'

import { useEffect, useState } from 'react'
import { setConsent, getConsent, acceptAll, rejectAll, type ConsentPreferences } from '@/lib/consent/consent-store'
import { X } from 'lucide-react'

export function CookieBanner() {
    const [prefs, setLocalPrefs] = useState<ConsentPreferences | null>(null)
    const [showCustomize, setShowCustomize] = useState(false)

    useEffect(() => {
        const consent = getConsent()
        setLocalPrefs(consent)
    }, [])

    if (!prefs || prefs.state !== 'pending') return null

    return (
        <>
            <div className="fixed bottom-0 left-0 right-0 z-50 bg-zinc-900 text-white p-4 md:p-6 border-t border-zinc-800">
                <div className="max-w-6xl mx-auto">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div className="flex-1">
                            <p className="text-sm md:text-base">
                                We use cookies and similar technologies for analytics, targeted advertising, and to improve
                                your experience. Some services use third-party cookies.
                            </p>
                        </div>
                        <div className="flex gap-2 flex-shrink-0">
                            <button
                                onClick={() => rejectAll()}
                                className="px-4 py-2 rounded border border-zinc-700 hover:bg-zinc-800 text-sm font-medium transition-colors"
                            >
                                Reject
                            </button>
                            <button
                                onClick={() => setShowCustomize(true)}
                                className="px-4 py-2 rounded border border-zinc-700 hover:bg-zinc-800 text-sm font-medium transition-colors"
                            >
                                Customize
                            </button>
                            <button
                                onClick={() => acceptAll()}
                                className="px-4 py-2 rounded bg-zinc-100 text-zinc-900 hover:bg-white text-sm font-medium transition-colors"
                            >
                                Accept All
                            </button>
                        </div>
                    </div>
                    <button
                        onClick={() => rejectAll()}
                        className="absolute top-4 right-4 p-1 hover:bg-zinc-800 rounded transition-colors"
                        aria-label="Close"
                    >
                        <X size={20} />
                    </button>
                </div>
            </div>

            {showCustomize && <CustomizeModal onClose={() => setShowCustomize(false)} initial={prefs} />}
        </>
    )
}

function CustomizeModal({
    onClose,
    initial,
}: {
    onClose: () => void
    initial: ConsentPreferences
}) {
    const [analytics, setAnalytics] = useState(initial.analytics)
    const [marketing, setMarketing] = useState(initial.marketing)

    const handleSave = () => {
        setConsent({ state: 'customized', analytics, marketing, functional: true })
        onClose()
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div className="bg-zinc-900 text-white rounded-lg shadow-xl max-w-sm w-full p-6 border border-zinc-800">
                <h2 className="font-semibold text-lg mb-4">Cookie Preferences</h2>

                <div className="space-y-3">
                    <div className="p-3 border border-zinc-700 rounded opacity-60">
                        <div className="flex items-center gap-3">
                            <input type="checkbox" checked disabled className="w-4 h-4" />
                            <div>
                                <div className="font-medium text-sm">Essential</div>
                                <div className="text-xs text-zinc-400">Required for functionality</div>
                            </div>
                        </div>
                    </div>

                    <label className="flex items-center gap-3 p-3 border border-zinc-700 rounded cursor-pointer hover:bg-zinc-800 transition-colors">
                        <input
                            type="checkbox"
                            checked={analytics}
                            onChange={(e) => setAnalytics(e.target.checked)}
                            className="w-4 h-4"
                        />
                        <div>
                            <div className="font-medium text-sm">Analytics</div>
                            <div className="text-xs text-zinc-400">Help us improve with usage data</div>
                        </div>
                    </label>

                    <label className="flex items-center gap-3 p-3 border border-zinc-700 rounded cursor-pointer hover:bg-zinc-800 transition-colors">
                        <input
                            type="checkbox"
                            checked={marketing}
                            onChange={(e) => setMarketing(e.target.checked)}
                            className="w-4 h-4"
                        />
                        <div>
                            <div className="font-medium text-sm">Marketing</div>
                            <div className="text-xs text-zinc-400">Personalized content</div>
                        </div>
                    </label>
                </div>

                <div className="flex gap-2 mt-6">
                    <button
                        onClick={onClose}
                        className="flex-1 px-4 py-2 text-sm border border-zinc-700 rounded hover:bg-zinc-800 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        className="flex-1 px-4 py-2 text-sm bg-zinc-100 text-zinc-900 rounded hover:bg-white font-medium transition-colors"
                    >
                        Save
                    </button>
                </div>
            </div>
        </div>
    )
}
