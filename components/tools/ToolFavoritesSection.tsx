'use client'

import { useTranslations } from 'next-intl'
import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { Heart } from 'lucide-react'
import { ToolIcon } from './ToolIcon'
import { getToolUrl } from '@/lib/utils'
import { getCreditCost } from '@/lib/credits/config'
import type { ToolConfig } from '@/lib/tools/registry'

const FAVORITES_KEY = 'vhl_favorites'

function readFavorites(): string[] {
    try { return JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]') } catch { return [] }
}

function slugToLabel(nameKey: string): string {
    return nameKey
        .replace('tools.', '')
        .replace('.name', '')
        .replace(/_/g, ' ')
        .replace(/\b\w/g, c => c.toUpperCase())
}

export function ToolFavoritesSection({
    tools,
    locale,
}: {
    tools: ToolConfig[]
    locale: string
}) {
    const tx = useTranslations('tool_favorites_section')
    const [favSlugs, setFavSlugs] = useState<string[]>([])

    const sync = useCallback(() => setFavSlugs(readFavorites()), [])

    useEffect(() => {
        sync()
        window.addEventListener('vhl-favorites-changed', sync)
        return () => window.removeEventListener('vhl-favorites-changed', sync)
    }, [sync])

    const favorites = tools.filter(t => favSlugs.includes(t.slug))
    if (favorites.length === 0) return null

    return (
        <section className="px-4 pt-8 pb-0 sm:px-6">
            <div className="mx-auto max-w-7xl">
                <div className="mb-4 flex items-center gap-2">
                    <Heart className="h-4 w-4 fill-current text-rose-500" />
                    <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        {tx('favorites')}
                    </h2>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {favorites.map(tool => (
                        <Link
                            key={tool.slug}
                            href={getToolUrl(locale, tool.slug)}
                            className="group relative flex flex-col rounded-2xl border border-rose-100 bg-rose-50/40 p-5 transition-all hover:border-rose-200 hover:shadow-sm dark:border-rose-900/30 dark:bg-rose-950/10 dark:hover:border-rose-800/50"
                        >
                            <div className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${tool.color || 'from-indigo-500 to-cyan-500'} text-white shadow-sm group-hover:scale-105 transition-transform`}>
                                <ToolIcon iconRef={tool.icon} size={16} className="opacity-90" />
                            </div>
                            <p className="font-bold text-sm text-zinc-900 dark:text-zinc-50 group-hover:text-brand-600 transition-colors">
                                {slugToLabel(tool.nameKey)}
                            </p>
                            <p className="mt-1 text-xs text-zinc-500 line-clamp-2 leading-relaxed dark:text-zinc-600">
                                {slugToLabel(tool.descriptionKey)}
                            </p>
                            <span className="mt-3 inline-flex w-fit items-center gap-1 rounded-full bg-brand-50 border border-brand-100 px-2 py-0.5 text-[11px] font-semibold text-brand-700 dark:bg-brand-950 dark:border-brand-900 dark:text-brand-400">
                                ⚡ {getCreditCost(tool.slug)} cr
                            </span>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    )
}
