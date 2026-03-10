'use client'

import { useState, useMemo } from 'react'
import { Copy, Check, Hash } from 'lucide-react'
import { cn, copyToClipboard } from '@/lib/utils'

export function HashtagResultsView({
    results,
    locale
}: {
    results: string[]
    locale: string
}) {
    // Parse the strict output into manageable objects
    const parsedTags = useMemo(() => {
        return results.map(item => {
            if (item.includes('|')) {
                const [tag, tier] = item.split('|')
                return { tag: tag.trim(), tier: tier.trim().toLowerCase() }
            }
            // Fallback for badly formatted strings
            return { tag: item.trim(), tier: 'medium' }
        })
    }, [results])

    // State tracks which tags are actively selected (by exact tag string)
    const [selected, setSelected] = useState<string[]>(parsedTags.map(t => t.tag))
    const [copied, setCopied] = useState(false)

    // Grouping by tier for visual UI
    const groups = useMemo(() => {
        const map: Record<string, { tag: string, tier: string }[]> = {
            mega: [],
            large: [],
            medium: [],
            niche: [],
            other: []
        }

        for (const t of parsedTags) {
            if (map[t.tier]) {
                map[t.tier].push(t)
            } else {
                map.other.push(t)
            }
        }
        return map
    }, [parsedTags])

    const getTierLabel = (tier: string) => {
        switch (tier) {
            case 'mega': return locale === 'es' ? 'Alcance Masivo (+1M)' : 'Massive Reach (1M+)'
            case 'large': return locale === 'es' ? 'Alta Frecuencia (100K-1M)' : 'High Frequency (100K-1M)'
            case 'medium': return locale === 'es' ? 'Alcance Medio (10K-100K)' : 'Medium Reach (10K-100K)'
            case 'niche': return locale === 'es' ? 'Nicho / Específicos (<10K)' : 'Niche Specific (<10K)'
            default: return locale === 'es' ? 'Otros' : 'Other'
        }
    }

    const toggleSelectAll = () => {
        if (selected.length === parsedTags.length) {
            setSelected([])
        } else {
            setSelected(parsedTags.map(t => t.tag))
        }
    }

    const toggleTag = (tag: string) => {
        setSelected(prev =>
            prev.includes(tag)
                ? prev.filter(t => t !== tag)
                : [...prev, tag]
        )
    }

    const handleCopy = async () => {
        if (selected.length === 0) return;
        const textToCopy = selected.join(' ')
        await copyToClipboard(textToCopy)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex flex-col">
                    <span className="text-sm font-semibold text-slate-900">
                        {locale === 'es' ? 'Hashtags seleccionados' : 'Selected hashtags'}
                    </span>
                    <span className="text-xs text-slate-500">
                        {selected.length} / {parsedTags.length} {locale === 'es' ? 'etiquetas activas' : 'active tags'}
                    </span>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={toggleSelectAll}
                        className="text-sm font-medium text-slate-600 hover:text-brand-600 transition-colors px-2 py-1"
                    >
                        {selected.length === parsedTags.length
                            ? (locale === 'es' ? 'Deseleccionar todo' : 'Deselect all')
                            : (locale === 'es' ? 'Seleccionar todo' : 'Select all')}
                    </button>
                    <button
                        onClick={handleCopy}
                        disabled={selected.length === 0}
                        className="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 disabled:bg-slate-300 text-white px-4 py-2 rounded-lg text-sm font-bold transition-all shadow-sm active:scale-95"
                    >
                        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        {copied
                            ? (locale === 'es' ? '¡Copiados!' : 'Copied!')
                            : (locale === 'es' ? 'Copiar seleccionados' : 'Copy selected')}
                    </button>
                </div>
            </div>

            <div className="space-y-6">
                {(['mega', 'large', 'medium', 'niche', 'other'] as const).map(tier => {
                    const items = groups[tier]
                    if (!items || items.length === 0) return null;

                    return (
                        <div key={tier} className="space-y-3">
                            <h3 className="text-sm font-bold text-slate-700 flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
                                <Hash className="w-3.5 h-3.5 text-slate-400" />
                                {getTierLabel(tier)}
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                {items.map((item, idx) => {
                                    const isSelected = selected.includes(item.tag);
                                    return (
                                        <button
                                            key={idx}
                                            onClick={() => toggleTag(item.tag)}
                                            className={cn(
                                                "px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 border",
                                                isSelected
                                                    ? "bg-brand-50 border-brand-200 text-brand-700 shadow-sm"
                                                    : "bg-white border-slate-200 text-slate-500 hover:border-slate-300 hover:bg-slate-50 opacity-70"
                                            )}
                                        >
                                            {item.tag}
                                        </button>
                                    )
                                })}
                            </div>
                        </div>
                    )
                })}
            </div>

            <div className="mt-4 border-t border-slate-100 pt-4">
                <p className="text-xs text-slate-500 text-center">
                    {locale === 'es'
                        ? '💡 Mezclar diferentes niveles de popularidad ayuda a rankear en hashtags pequeños y competir en los grandes.'
                        : '💡 Mixing different popularity tiers helps you rank on smaller tags while competing for the big ones.'}
                </p>
            </div>
        </div>
    )
}
