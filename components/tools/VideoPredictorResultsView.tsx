'use client'

import { useMemo } from 'react'
import { Sparkles, Download, Target, TrendingUp, AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface VideoPredictorData {
    score: number
    analysis: string
    suggestions: { title: string; text: string }[]
}

function parsePredictorAnalysis(raw: string): VideoPredictorData {
    const extractTag = (tag: string, defaultVal: string = '') => {
        const regex = new RegExp(`\\[${tag}\\]([\\s\\S]*?)\\[\\/${tag}\\]`, 'i')
        const match = raw.match(regex)
        return match ? match[1].trim() : defaultVal
    }

    const extractSuggestions = () => {
        const regex = /\[SUGGESTION\]([\s\S]*?)\[\/SUGGESTION\]/gi
        return Array.from(raw.matchAll(regex)).map(m => {
            const parts = m[1].split('|')
            return {
                title: (parts[0] || '').trim(),
                text: (parts[1] || parts[0] || '').trim()
            }
        })
    }

    const rawScore = extractTag('SCORE', '0')
    const parsedScore = parseInt(rawScore.replace(/\D/g, ''), 10) || 0

    return {
        score: Math.min(Math.max(parsedScore, 0), 100), // Clamp 0-100
        analysis: extractTag('ANALYSIS', 'No detailed analysis provided.'),
        suggestions: extractSuggestions(),
    }
}

export function VideoPredictorResultsView({ results, locale }: { results: string[], locale: string }) {
    const report = useMemo(() => parsePredictorAnalysis(results[0] || ''), [results])

    const handleDownload = () => {
        const lines = [
            `VIDEO PERFORMANCE PREDICTION — ViralHighlight`,
            `\n--- POTENTIAL VIRAL SCORE ---`,
            `Score: ${report.score}/100`,
            `\n--- ANALYSIS ---`,
            report.analysis,
            `\n--- HOW TO IMPROVE IT ---`,
            ...report.suggestions.map((t, i) => `${i + 1}. ${t.title}: ${t.text}`),
        ]
        const blob = new Blob([lines.join('\n')], { type: 'text/plain' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'video-prediction.txt'
        a.click()
        URL.revokeObjectURL(url)
    }

    // Determine color based on score
    const getScoreColor = (score: number) => {
        if (score >= 80) return 'text-green-500 bg-green-50 border-green-200'
        if (score >= 50) return 'text-amber-500 bg-amber-50 border-amber-200'
        return 'text-red-500 bg-red-50 border-red-200'
    }

    // Determine icon based on score
    const getScoreIcon = (score: number) => {
        if (score >= 80) return <TrendingUp className="h-6 w-6 text-green-500" />
        if (score >= 50) return <AlertTriangle className="h-6 w-6 text-amber-500" />
        return <AlertTriangle className="h-6 w-6 text-red-500" />
    }

    const scoreTheme = getScoreColor(report.score)

    return (
        <div className="space-y-6">
            {/* Header / Download */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div>
                    <h3 className="text-lg font-bold text-slate-900 border-l-4 border-cyan-500 pl-3">
                        {locale === 'es' ? 'Pronóstico de Rendimiento' : 'Performance Forecast'}
                    </h3>
                    <p className="text-sm text-slate-500 mt-1 ml-4">
                        {locale === 'es' ? 'Potencial antes de publicar.' : 'Estimated potential before hitting publish.'}
                    </p>
                </div>
                <button
                    onClick={handleDownload}
                    className="flex-shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 transition"
                >
                    <Download className="h-4 w-4" />
                    {locale === 'es' ? 'Descargar Reporte' : 'Download Report'}
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Score Circular Display */}
                <div className={cn("col-span-1 rounded-2xl border p-6 flex flex-col items-center justify-center text-center shadow-sm", scoreTheme)}>
                    {getScoreIcon(report.score)}
                    <h4 className="text-sm font-bold uppercase tracking-wide opacity-80 mt-2 mb-1">
                        {locale === 'es' ? 'Viral Score' : 'Viral Score'}
                    </h4>
                    <div className="text-5xl font-black tabular-nums">
                        {report.score}<span className="text-2xl opacity-50">%</span>
                    </div>
                </div>

                {/* Analysis Justification */}
                <div className="col-span-1 md:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h4 className="flex items-center gap-2 font-bold text-slate-800 text-sm uppercase tracking-wide mb-3">
                        <Target className="h-4 w-4 text-cyan-500" />
                        {locale === 'es' ? 'Análisis del Algoritmo' : 'Algorithm Analysis'}
                    </h4>
                    <p className="text-slate-600 text-sm leading-relaxed">
                        {report.analysis}
                    </p>
                </div>
            </div>

            {/* Tactical Suggestions */}
            <div className="rounded-xl border border-cyan-200 bg-cyan-50/50 p-6 shadow-sm">
                <h4 className="flex items-center gap-2 font-bold text-cyan-800 text-sm uppercase tracking-wide mb-4">
                    <Sparkles className="h-4 w-4" />
                    {locale === 'es' ? 'Cómo Subir Tu Puntuación' : 'How To Increase Your Score'}
                </h4>
                <div className="grid gap-3">
                    {report.suggestions.map((sug, i) => (
                        <div key={i} className="flex gap-3 bg-white p-4 rounded-lg border border-cyan-100 shadow-sm">
                            <div className="flex-shrink-0 h-6 w-6 rounded-full bg-cyan-100 text-cyan-800 flex items-center justify-center font-bold text-xs mt-0.5">
                                {i + 1}
                            </div>
                            <div>
                                <p className="font-bold text-slate-900 text-sm">{sug.title}</p>
                                <p className="text-slate-600 text-xs sm:text-sm mt-1">{sug.text}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
