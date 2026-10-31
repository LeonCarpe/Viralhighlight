'use client'

import { useState } from 'react'
import { Copy, Check, Smile } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useTranslations } from 'next-intl'

export function EmojiGeneratorResultsView({ results, locale }: { results: string[], locale: string }) {
    const tx = useTranslations('tool_results.emoji_generator')
    const t = useTranslations('tool_page.emoji_generator')
    const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

    const handleCopy = (text: string, index: number) => {
        navigator.clipboard.writeText(text)
        setCopiedIndex(index)
        setTimeout(() => setCopiedIndex(null), 2000)
    }

    return (
        <div className="space-y-6">
            <div className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50/50 p-5 shadow-sm">
                <h3 className="text-lg font-bold text-amber-900 border-l-4 border-amber-500 pl-3 flex items-center gap-2">
                    <Smile className="h-5 w-5 text-amber-600" />
                    {t('results_title')}
                </h3>
                <p className="text-sm text-amber-700 mt-1 ml-4">
                    {t('results_subtitle')}
                </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
                {results.map((emojiSet, i) => (
                    <div
                        key={i}
                        className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm transition-all hover:border-amber-300 hover:shadow-md hover:bg-slate-50"
                    >
                        <p className="text-xl tracking-widest">
                            {emojiSet}
                        </p>

                        <button
                            onClick={() => handleCopy(emojiSet, i)}
                            className={cn(
                                "inline-flex flex-shrink-0 items-center justify-center rounded-lg p-2 transition-all",
                                copiedIndex === i
                                    ? "bg-amber-100 text-amber-700"
                                    : "bg-slate-100 text-slate-500 hover:bg-amber-50 hover:text-amber-600"
                            )}
                            title={tx('copy')}
                        >
                            {copiedIndex === i ? (
                                <Check className="h-4 w-4" />
                            ) : (
                                <Copy className="h-4 w-4" />
                            )}
                        </button>
                    </div>
                ))}

                {results.length === 0 && (
                    <div className="sm:col-span-2 rounded-xl border border-slate-200 border-dashed p-8 text-center text-slate-500 bg-white">
                        {t('empty_state')}
                    </div>
                )}
            </div>
        </div>
    )
}
