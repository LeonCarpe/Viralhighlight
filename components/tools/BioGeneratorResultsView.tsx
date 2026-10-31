'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Copy, Check, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'

export function BioGeneratorResultsView({ results, locale }: { results: string[], locale: string }) {
    const tx = useTranslations('tool_results.bio_generator')
    const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

    const handleCopy = (text: string, index: number) => {
        navigator.clipboard.writeText(text)
        setCopiedIndex(index)
        setTimeout(() => setCopiedIndex(null), 2000)
    }

    return (
        <div className="space-y-6">
            <div className="rounded-2xl border border-brand-200 bg-gradient-to-r from-brand-50 to-white p-5 shadow-sm">
                <h3 className="text-lg font-bold text-brand-900 border-l-4 border-brand-500 pl-3 flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-brand-500" />
                    {tx('your_bios_are_ready')}
                </h3>
                <p className="text-sm text-brand-700 mt-1 ml-4">
                    {tx('copy_the_one_you_like_most')}
                </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2">
                {results.map((bio, i) => (
                    <div
                        key={i}
                        className="group relative flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-brand-300 hover:shadow-md"
                    >
                        <p className="text-slate-800 text-sm leading-relaxed whitespace-pre-wrap font-medium">
                            {bio}
                        </p>

                        <div className="mt-4 flex justify-end">
                            <button
                                onClick={() => handleCopy(bio, i)}
                                className={cn(
                                    "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
                                    copiedIndex === i
                                        ? "bg-emerald-100 text-emerald-700 border border-emerald-200"
                                        : "bg-slate-100 text-slate-600 hover:bg-brand-50 hover:text-brand-600 border border-slate-200 hover:border-brand-200"
                                )}
                            >
                                {copiedIndex === i ? (
                                    <>
                                        <Check className="h-3.5 w-3.5" />
                                        {tx('copied')}
                                    </>
                                ) : (
                                    <>
                                        <Copy className="h-3.5 w-3.5" />
                                        {tx('copy')}
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                ))}

                {results.length === 0 && (
                    <div className="md:col-span-2 rounded-xl border border-slate-200 border-dashed p-8 text-center text-slate-500 bg-white">
                        {tx('generate_bios_to_see_the_output')}
                    </div>
                )}
            </div>
        </div>
    )
}
