'use client'

import { useEffect, useState } from 'react'
import { DEFAULT_LOCALE, isLocale } from '@/lib/i18n/locales'

type UiMessages = {
    error_title: string
    error_description: string
    try_again: string
}

// global-error replaces the root layout, so no next-intl provider exists here.
// Resolve the locale from the URL and load only that locale's `ui` messages.
const FALLBACK: UiMessages = {
    error_title: 'Something went wrong',
    error_description: 'An unexpected error occurred. Our team has been notified.',
    try_again: 'Try again',
}

export default function GlobalError({
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    const [ui, setUi] = useState<UiMessages>(FALLBACK)

    useEffect(() => {
        const segment = window.location.pathname.split('/')[1]
        const locale = isLocale(segment) ? segment : DEFAULT_LOCALE
        import(`../messages/${locale}.json`)
            .then((mod) => setUi({ ...FALLBACK, ...mod.default.ui }))
            .catch(() => {})
    }, [])

    return (
        <html>
            <body>
                <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-4 text-center">
                    <h2 className="text-xl font-bold text-slate-900 mb-2">{ui.error_title}</h2>
                    <p className="text-sm text-slate-500 mb-6 max-w-sm">{ui.error_description}</p>
                    <button
                        onClick={reset}
                        className="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-700 transition-colors"
                    >
                        {ui.try_again}
                    </button>
                </div>
            </body>
        </html>
    )
}
