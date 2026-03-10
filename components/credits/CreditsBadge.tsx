'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { Zap, AlertTriangle } from 'lucide-react'
import Link from 'next/link'
import { useLocale } from 'next-intl'

interface CreditInfo {
    remaining: number
    used: number
    plan: string
    resetAt: string
}

export default function CreditsBadge() {
    const { data: session } = useSession()
    const locale = useLocale()
    const [credits, setCredits] = useState<CreditInfo | null>(null)

    useEffect(() => {
        if (!session?.user) return
        fetch('/api/credits/usage')
            .then(r => r.json())
            .then(data => setCredits(data))
            .catch(() => null)
    }, [session])

    if (!session?.user || !credits) return null

    const isLow = credits.remaining <= 10
    const isEmpty = credits.remaining === 0
    const isPro = credits.plan === 'pro'
    const total = isPro ? 1000 : 50
    const pct = Math.max(0, Math.min(100, (credits.remaining / total) * 100))

    return (
        <div className={`rounded-xl border p-4 text-sm ${isEmpty ? 'border-red-200 bg-red-50' : isLow ? 'border-amber-200 bg-amber-50' : 'border-slate-200 bg-white'}`}>
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5 font-semibold text-slate-700">
                    {(isEmpty || isLow) ? (
                        <AlertTriangle className={`w-4 h-4 ${isEmpty ? 'text-red-500' : 'text-amber-500'}`} />
                    ) : (
                        <Zap className="w-4 h-4 text-brand-500" />
                    )}
                    {locale === 'es' ? 'Créditos' : 'Credits'}
                </div>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${isPro ? 'bg-brand-100 text-brand-700' : 'bg-slate-100 text-slate-600'}`}>
                    {isPro ? 'Pro' : 'Free'}
                </span>
            </div>

            {/* Progress bar */}
            <div className="h-1.5 rounded-full bg-slate-100 mb-2 overflow-hidden">
                <div
                    className={`h-full rounded-full transition-all ${isEmpty ? 'bg-red-400' : isLow ? 'bg-amber-400' : 'bg-brand-500'}`}
                    style={{ width: `${pct}%` }}
                />
            </div>

            <div className="flex items-center justify-between">
                <span className={`font-bold ${isEmpty ? 'text-red-600' : isLow ? 'text-amber-600' : 'text-slate-800'}`}>
                    {credits.remaining} / {total}
                </span>
                {!isPro && (
                    <Link
                        href={`/${locale}/pricing`}
                        className="text-xs font-semibold text-brand-600 hover:text-brand-700 underline underline-offset-2"
                    >
                        {locale === 'es' ? 'Mejorar plan' : 'Upgrade'}
                    </Link>
                )}
            </div>

            {isEmpty && (
                <p className={`mt-2 text-xs ${isEmpty ? 'text-red-600' : 'text-amber-600'}`}>
                    {locale === 'es'
                        ? 'Sin créditos. Mejora tu plan para continuar.'
                        : 'No credits left. Upgrade to keep generating.'}
                </p>
            )}
            {isLow && !isEmpty && (
                <p className="mt-2 text-xs text-amber-600">
                    {locale === 'es' ? '¡Quedan pocos créditos!' : 'Running low on credits!'}
                </p>
            )}
        </div>
    )
}
