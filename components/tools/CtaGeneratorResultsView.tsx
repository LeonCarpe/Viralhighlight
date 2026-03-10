'use client'

import { useState } from 'react'
import { Copy, Check, Megaphone } from 'lucide-react'
import { cn } from '@/lib/utils'

export function CtaGeneratorResultsView({ results, locale }: { results: string[], locale: string }) {
    const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

    const handleCopy = (text: string, index: number) => {
        navigator.clipboard.writeText(text)
        setCopiedIndex(index)
        setTimeout(() => setCopiedIndex(null), 2000)
    }

    return (
        <div className="space-y-6">
            <div className="rounded-2xl border border-rose-200 bg-gradient-to-r from-rose-50 to-red-50/50 p-5 shadow-sm">
                <h3 className="text-lg font-bold text-rose-900 border-l-4 border-rose-500 pl-3 flex items-center gap-2">
                    <Megaphone className="h-5 w-5 text-rose-600" />
                    {locale === 'es' ? 'Llamados a la Acción' : 'Calls to Action'}
                </h3>
                <p className="text-sm text-rose-700 mt-1 ml-4">
                    {locale === 'es'
                        ? 'Copia el CTA que mejor encaje con los objetivos de tu post.'
                        : 'Copy the CTA that best aligns with your post goals.'}
                </p>
            </div>

            <div className="space-y-3">
                {results.map((cta, i) => (
                    <div
                        key={i}
                        className="group flex items-start sm:items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:border-rose-300 hover:shadow-md hover:bg-slate-50 flex-col sm:flex-row"
                    >
                        <p className="text-sm text-slate-800 flex-1 leading-relaxed">
                            {cta}
                        </p>

                        <button
                            onClick={() => handleCopy(cta, i)}
                            className={cn(
                                "inline-flex flex-shrink-0 items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-all w-full sm:w-auto",
                                copiedIndex === i
                                    ? "bg-rose-100 text-rose-700"
                                    : "bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-600"
                            )}
                            title={locale === 'es' ? 'Copiar CTA' : 'Copy CTA'}
                        >
                            {copiedIndex === i ? (
                                <>
                                    <Check className="h-3.5 w-3.5" />
                                    {locale === 'es' ? 'Copiado' : 'Copied'}
                                </>
                            ) : (
                                <>
                                    <Copy className="h-3.5 w-3.5" />
                                    {locale === 'es' ? 'Copiar' : 'Copy'}
                                </>
                            )}
                        </button>
                    </div>
                ))}

                {results.length === 0 && (
                    <div className="rounded-xl border border-slate-200 border-dashed p-8 text-center text-slate-500 bg-white">
                        {locale === 'es' ? 'Genera CTAs para ver los resultados aquí.' : 'Generate CTAs to see the output here.'}
                    </div>
                )}
            </div>
        </div>
    )
}
