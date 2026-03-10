'use client'

import { useMemo } from 'react'
import { Link2, Clock, Sparkles, MoveRight, Download } from 'lucide-react'

interface VideoAnalysisData {
    hook: string
    structure: string
    duration: string
    tips: { title: string; text: string }[]
}

function parseVideoAnalysis(raw: string): VideoAnalysisData {
    const extractSingle = (tag: string) => {
        const regex = new RegExp(`\\[${tag}\\]([\\s\\S]*?)\\[\\/${tag}\\]`, 'i')
        const match = raw.match(regex)
        return match ? match[1].trim() : ''
    }

    const extractTips = () => {
        const regex = /\[TIP\]([\s\S]*?)\[\/TIP\]/gi
        return Array.from(raw.matchAll(regex)).map(m => {
            const parts = m[1].split('|')
            return {
                title: (parts[0] || '').trim(),
                text: (parts[1] || parts[0] || '').trim()
            }
        })
    }

    return {
        hook: extractSingle('HOOK'),
        structure: extractSingle('STRUCTURE'),
        duration: extractSingle('DURATION'),
        tips: extractTips(),
    }
}

export function ViralVideoAnalyzerResultsView({ results, locale }: { results: string[], locale: string }) {
    const report = useMemo(() => parseVideoAnalysis(results[0] || ''), [results])

    const handleDownload = () => {
        const lines = [
            `VIRAL VIDEO ANALYSIS — ViralHighlight`,
            `\n--- THE HOOK ---`,
            report.hook,
            `\n--- STRUCTURE ---`,
            report.structure,
            `\n--- OPTIMAL DURATION ---`,
            report.duration,
            `\n--- HOW TO REPLICATE ---`,
            ...report.tips.map((t, i) => `${i + 1}. ${t.title}: ${t.text}`),
        ]
        const blob = new Blob([lines.join('\n')], { type: 'text/plain' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'viral-video-analysis.txt'
        a.click()
        URL.revokeObjectURL(url)
    }

    return (
        <div className="space-y-6">
            {/* Header / Download */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div>
                    <h3 className="text-lg font-bold text-slate-900 border-l-4 border-fuchsia-500 pl-3">
                        {locale === 'es' ? 'Desglose del Vídeo' : 'Video Breakdown'}
                    </h3>
                    <p className="text-sm text-slate-500 mt-1 ml-4">
                        {locale === 'es' ? 'La anatomía de este vídeo viral calculada por IA' : 'The anatomy of this viral video calculated by AI'}
                    </p>
                </div>
                <button
                    onClick={handleDownload}
                    className="flex-shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 transition"
                >
                    <Download className="h-4 w-4" />
                    {locale === 'es' ? 'Desacargar Notas' : 'Download Notes'}
                </button>
            </div>

            {/* Hook & Duration Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                {/* Hook takes up more space */}
                <div className="md:col-span-8 rounded-xl border border-fuchsia-200 bg-fuchsia-50 p-5 shadow-sm">
                    <h4 className="flex items-center gap-2 font-bold text-fuchsia-800 text-sm uppercase tracking-wide mb-3">
                        <Link2 className="h-4 w-4" />
                        {locale === 'es' ? 'El Gancho (Hook)' : 'The Hook'}
                    </h4>
                    <p className="text-slate-800 leading-relaxed text-sm md:text-base">
                        {report.hook}
                    </p>
                </div>

                {/* Duration */}
                <div className="md:col-span-4 rounded-xl border border-blue-200 bg-blue-50 p-5 shadow-sm">
                    <h4 className="flex items-center gap-2 font-bold text-blue-800 text-sm uppercase tracking-wide mb-3">
                        <Clock className="h-4 w-4" />
                        {locale === 'es' ? 'Duración Óptima' : 'Optimal Duration'}
                    </h4>
                    <p className="text-slate-800 leading-relaxed text-sm md:text-base font-semibold">
                        {report.duration}
                    </p>
                </div>
            </div>

            {/* Structure */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h4 className="flex items-center gap-2 font-bold text-slate-800 text-sm uppercase tracking-wide mb-4">
                    <Sparkles className="h-4 w-4 text-amber-500" />
                    {locale === 'es' ? 'Estructura Visual y Guion' : 'Visual & Script Structure'}
                </h4>
                <div className="text-slate-700 text-sm md:text-base leading-relaxed bg-slate-50 rounded-lg p-4 border border-slate-100">
                    {report.structure}
                </div>
            </div>

            {/* Tips for replication */}
            <div className="rounded-xl border border-green-200 bg-green-50 p-6 shadow-sm">
                <h4 className="flex items-center gap-2 font-bold text-green-800 text-sm uppercase tracking-wide mb-4">
                    <MoveRight className="h-4 w-4" />
                    {locale === 'es' ? 'Cómo replicar este éxito' : 'How to replicate this success'}
                </h4>
                <div className="grid gap-3">
                    {report.tips.map((tip, i) => (
                        <div key={i} className="flex gap-3 bg-white p-3 rounded-lg border border-green-100 shadow-sm">
                            <div className="flex-shrink-0 h-6 w-6 rounded-full bg-green-200 text-green-800 flex items-center justify-center font-bold text-xs">
                                {i + 1}
                            </div>
                            <div>
                                <p className="font-bold text-slate-900 text-sm">{tip.title}</p>
                                <p className="text-slate-600 text-xs sm:text-sm mt-1">{tip.text}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
