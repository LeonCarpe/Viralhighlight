'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Coins, ChevronRight } from 'lucide-react'

interface Props {
    locale: string
    labelCredits: string
    labelBuyMore: string
}

export function CreditsCard({ locale, labelCredits, labelBuyMore }: Props) {
    const [remaining, setRemaining] = useState<number | null>(null)
    const [loadFailed, setLoadFailed] = useState(false)

    useEffect(() => {
        fetch('/api/credits/usage')
            .then(r => (r.ok ? r.json() : null))
            .then(d => {
                if (d?.remaining != null) setRemaining(d.remaining)
                else setLoadFailed(true)
            })
            .catch(() => setLoadFailed(true))
    }, [])

    return (
        <div className="relative group overflow-hidden rounded-3xl bg-white dark:bg-zinc-900 p-6 shadow-sm border border-zinc-200 dark:border-zinc-800 transition-all hover:shadow-md md:w-64">
            <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-brand-500/5 blur-2xl group-hover:bg-brand-500/10 transition-colors" />
            <div className="relative z-10">
                <div className="flex items-center gap-2 text-brand-600 mb-3">
                    <Coins className="h-5 w-5" />
                    <span className="text-xs font-bold uppercase tracking-wider">{labelCredits}</span>
                </div>
                <div className="flex items-baseline gap-1">
                    {loadFailed ? (
                        <span className="text-4xl font-black text-zinc-400">—</span>
                    ) : remaining === null ? (
                        <div className="h-10 w-20 rounded-lg bg-zinc-100 dark:bg-zinc-800 animate-pulse" />
                    ) : (
                        <span className="text-4xl font-black text-zinc-900 dark:text-zinc-50">
                            {remaining.toLocaleString()}
                        </span>
                    )}
                </div>
                <Link
                    href={`/${locale}/pricing`}
                    className="mt-4 flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-700 transition-colors"
                >
                    {labelBuyMore} <ChevronRight className="h-3 w-3" />
                </Link>
            </div>
        </div>
    )
}
