'use client'

import { useMemo } from 'react'
import { Sparkles, Download, Sword } from 'lucide-react'
import { cn } from '@/lib/utils'

interface CompetitorAnalysisData {
    rows: { metric: string; you: string; competitor: string }[]
    actions: { title: string; text: string }[]
}

function parseCompetitorAnalysis(raw: string): CompetitorAnalysisData {
    const extractRows = () => {
        const regex = /\[ROW\]([\s\S]*?)\[\/ROW\]/gi
        return Array.from(raw.matchAll(regex)).map(m => {
            const parts = m[1].split('|')
            return {
                metric: (parts[0] || '').trim(),
                you: (parts[1] || parts[0] || '').trim(),
                competitor: (parts[2] || parts[1] || parts[0] || '').trim(),
            }
        })
    }

    const extractActions = () => {
        const regex = /\[ACTION\]([\s\S]*?)\[\/ACTION\]/gi
        return Array.from(raw.matchAll(regex)).map(m => {
            const parts = m[1].split('|')
            return {
                title: (parts[0] || '').trim(),
                text: (parts[1] || parts[0] || '').trim()
            }
        })
    }

    return {
        rows: extractRows(),
        actions: extractActions(),
    }
}

export function CompetitorAnalyzerResultsView({ results, locale }: { results: string[], locale: string }) {
    const report = useMemo(() => parseCompetitorAnalysis(results[0] || ''), [results])

    const handleDownload = () => {
        const lines = [
            `COMPETITOR TACTICAL ANALYSIS — ViralHighlight`,
            `\n--- THE COMPARISON ---`,
            ...report.rows.map(r => `${r.metric}:\n  > You: ${r.you}\n  > Competitor: ${r.competitor}`),
            `\n--- HOW TO CLOSE THE GAP ---`,
            ...report.actions.map((t, i) => `${i + 1}. ${t.title}: ${t.text}`),
        ]
        const blob = new Blob([lines.join('\n')], { type: 'text/plain' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'competitor-analysis.txt'
        a.click()
        URL.revokeObjectURL(url)
    }

    return (
        <div className="space-y-6">
            {/* Header / Download */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div>
                    <h3 className="text-lg font-bold text-slate-900 border-l-4 border-orange-500 pl-3">
                        {locale === 'es' ? 'Desglose Estratégico' : 'Strategic Breakdown'}
                    </h3>
                    <p className="text-sm text-slate-500 mt-1 ml-4">
                        {locale === 'es' ? 'Cómo tu perfil se posiciona frente a la competencia.' : 'How your profile holds up against the competition.'}
                    </p>
                </div>
                <button
                    onClick={handleDownload}
                    className="flex-shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 transition"
                >
                    <Download className="h-4 w-4" />
                    {locale === 'es' ? 'Descargar Análisis' : 'Download Analysis'}
                </button>
            </div>

            {/* Comparison Table */}
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <div className="bg-slate-50 border-b border-slate-200 p-4 grid grid-cols-3 gap-2">
                    <div className="font-bold text-xs uppercase tracking-wide text-slate-500">Metric</div>
                    <div className="font-bold text-xs uppercase tracking-wide text-brand-600 flex items-center justify-center bg-brand-100/50 py-1 rounded w-full">You</div>
                    <div className="font-bold text-xs uppercase tracking-wide text-orange-600 flex items-center justify-center bg-orange-100/50 py-1 rounded w-full">Competitor</div>
                </div>

                <div className="divide-y divide-slate-100">
                    {report.rows.length > 0 ? report.rows.map((row, i) => (
                        <div key={i} className="grid grid-cols-3 gap-2 p-4 items-center hover:bg-slate-50 transition-colors">
                            <div className="font-semibold text-slate-800 text-sm md:text-base border-r border-slate-100 pr-2">
                                {row.metric}
                            </div>
                            <div className="text-center text-slate-600 font-medium text-sm md:text-base">
                                {row.you}
                            </div>
                            <div className="text-center text-slate-600 font-medium text-sm md:text-base">
                                {row.competitor}
                            </div>
                        </div>
                    )) : (
                        <div className="p-4 text-center text-sm text-slate-500">No comparison data captured. Please regenerate.</div>
                    )}
                </div>
            </div>

            {/* Tactical Actions */}
            <div className="rounded-xl border border-orange-200 bg-orange-50/50 p-6 shadow-sm">
                <h4 className="flex items-center gap-2 font-bold text-orange-800 text-sm uppercase tracking-wide mb-4">
                    <Sword className="h-4 w-4" />
                    {locale === 'es' ? 'Cómo Cerrar El Gap' : 'How To Close The Gap'}
                </h4>
                <div className="grid gap-3">
                    {report.actions.map((act, i) => (
                        <div key={i} className="flex gap-3 bg-white p-4 rounded-lg border border-orange-100 shadow-sm">
                            <div className="flex-shrink-0 h-6 w-6 rounded-full bg-orange-100 text-orange-800 flex items-center justify-center font-bold text-xs mt-0.5">
                                {i + 1}
                            </div>
                            <div>
                                <p className="font-bold text-slate-900 text-sm">{act.title}</p>
                                <p className="text-slate-600 text-xs sm:text-sm mt-1">{act.text}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
