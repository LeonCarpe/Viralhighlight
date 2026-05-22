'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { X, Zap, TrendingUp, Layers } from 'lucide-react'

const KEY = 'vhl_onboarding_done'

export default function OnboardingModal({ locale }: { locale: string }) {
    const [open, setOpen] = useState(false)

    useEffect(() => {
        if (!localStorage.getItem(KEY)) setOpen(true)
    }, [])

    function dismiss() {
        localStorage.setItem(KEY, '1')
        setOpen(false)
    }

    if (!open) return null

    const isEs = locale === 'es'

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="w-full max-w-md rounded-2xl bg-white dark:bg-zinc-900 shadow-2xl ring-1 ring-zinc-200 dark:ring-zinc-800">
                <div className="flex items-start justify-between p-6 pb-4">
                    <div>
                        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
                            {isEs ? 'Bienvenido a ViralHighlight' : 'Welcome to ViralHighlight'}
                        </h2>
                        <p className="mt-1 text-sm text-zinc-500">
                            {isEs ? 'Todo lo que necesitas para empezar' : 'Everything you need to get started'}
                        </p>
                    </div>
                    <button
                        onClick={dismiss}
                        aria-label="Close"
                        className="ml-4 rounded-lg p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="space-y-3 px-6 pb-5">
                    <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-600 dark:bg-brand-950 dark:text-brand-400">
                            <Zap className="h-4 w-4" />
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                                {isEs ? 'Herramientas IA de contenido' : 'AI content tools'}
                            </p>
                            <p className="text-xs text-zinc-500">
                                {isEs
                                    ? 'Genera hooks, guiones, ideas de vídeo y más en segundos.'
                                    : 'Generate hooks, scripts, video ideas and more in seconds.'}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
                            <span className="text-xs font-black">50</span>
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                                {isEs ? '50 créditos gratis al mes' : '50 free credits every month'}
                            </p>
                            <p className="text-xs text-zinc-500">
                                {isEs
                                    ? 'Cada herramienta usa 4–20 créditos. Se recargan cada mes.'
                                    : 'Each tool uses 4–20 credits. Credits reset monthly.'}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-purple-600 dark:bg-purple-950 dark:text-purple-400">
                            <TrendingUp className="h-4 w-4" />
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                                {isEs ? 'Viral Radar y Biblioteca' : 'Viral Radar & Library'}
                            </p>
                            <p className="text-xs text-zinc-500">
                                {isEs
                                    ? 'Analiza cuentas de la competencia y explora patrones virales probados.'
                                    : 'Analyze competitor accounts and explore proven viral patterns.'}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-400">
                            <Layers className="h-4 w-4" />
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                                {isEs ? 'Historial de generaciones' : 'Generation history'}
                            </p>
                            <p className="text-xs text-zinc-500">
                                {isEs
                                    ? 'Accede a todo lo que has generado desde tu dashboard.'
                                    : 'Access everything you\'ve generated from your dashboard.'}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex gap-2 border-t border-zinc-100 px-6 py-4 dark:border-zinc-800">
                    <Link
                        href={`/${locale}/tools`}
                        onClick={dismiss}
                        className="btn-primary flex-1 justify-center py-2.5 text-sm"
                    >
                        {isEs ? 'Empezar a crear' : 'Start creating'}
                    </Link>
                    <button
                        onClick={dismiss}
                        className="rounded-xl border border-zinc-200 px-4 py-2.5 text-sm text-zinc-600 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800"
                    >
                        {isEs ? 'Luego' : 'Maybe later'}
                    </button>
                </div>
            </div>
        </div>
    )
}
