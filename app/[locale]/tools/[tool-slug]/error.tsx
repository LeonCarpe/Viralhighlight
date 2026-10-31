'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'

export default function ToolError({
    error,
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    const t = useTranslations('errors')
    return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-slate-50 px-4 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-100 text-3xl">
                🔧
            </div>
            <div>
                <h2 className="text-xl font-bold text-slate-900">{t('tool_title')}</h2>
                <p className="mt-2 text-sm text-slate-500 max-w-sm mx-auto">
                    {error?.message || t('tool_unexpected')}
                </p>
            </div>
            <div className="flex items-center gap-3">
                <button onClick={reset} className="btn-primary">
                    {t('try_again')}
                </button>
                <Link href="." className="btn-secondary">
                    {t('all_tools')}
                </Link>
            </div>
        </div>
    )
}
