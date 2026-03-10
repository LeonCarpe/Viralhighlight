'use client'

import { useState } from 'react'
import { Copy, Check, AtSign } from 'lucide-react'
import { cn } from '@/lib/utils'

export function UsernameGeneratorResultsView({ results, locale }: { results: string[], locale: string }) {
    const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

    const handleCopy = (text: string, index: number) => {
        navigator.clipboard.writeText(text)
        setCopiedIndex(index)
        setTimeout(() => setCopiedIndex(null), 2000)
    }

    return (
        <div className="space-y-6">
            <div className="rounded-2xl border border-brand-200 bg-gradient-to-r from-emerald-50 to-teal-50/30 p-5 shadow-sm">
                <h3 className="text-lg font-bold text-emerald-900 border-l-4 border-emerald-500 pl-3 flex items-center gap-2">
                    <AtSign className="h-5 w-5 text-emerald-600" />
                    {locale === 'es' ? 'Ideas de Usuario Generadas' : 'Username Ideas Generated'}
                </h3>
                <p className="text-sm text-emerald-700 mt-1 ml-4">
                    {locale === 'es'
                        ? 'Copia los nombres que más te gusten y verifica si están disponibles.'
                        : 'Copy the names you like most and check their availability.'}
                </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-2">
                {results.map((username, i) => (
                    <div
                        key={i}
                        className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm transition-all hover:border-emerald-300 hover:shadow-md hover:bg-slate-50"
                    >
                        <p className="text-slate-800 text-sm font-bold tracking-tight">
                            @{username}
                        </p>

                        <button
                            onClick={() => handleCopy(username, i)}
                            className={cn(
                                "inline-flex flex-shrink-0 items-center justify-center rounded-lg p-2 transition-all",
                                copiedIndex === i
                                    ? "bg-emerald-100 text-emerald-700"
                                    : "bg-slate-100 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600"
                            )}
                            title={locale === 'es' ? 'Copiar' : 'Copy'}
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
                        {locale === 'es' ? 'Genera usuarios para ver los resultados aquí.' : 'Generate usernames to see the output here.'}
                    </div>
                )}
            </div>
        </div>
    )
}
