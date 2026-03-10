'use client'

import { useMemo } from 'react'
import { Download, Rocket, TrendingUp, Search, Eye } from 'lucide-react'
import { cn } from '@/lib/utils'

interface GapIdea {
    title: string
    reason: string
    traffic: string
    engagement: string
}

function parseGapAnalysis(raw: string): GapIdea[] {
    const rawIdeas = Array.from(raw.matchAll(/\[GAP\]([\s\S]*?)\[\/GAP\]/gi))

    return rawIdeas.map(m => {
        const parts = m[1].split('|')
        return {
            title: (parts[0] || 'Unknown Idea').trim(),
            reason: (parts[1] || 'No reason provided').trim(),
            traffic: (parts[2] || 'Medium').trim().toLowerCase(),
            engagement: (parts[3] || 'Medium').trim().toLowerCase(),
        }
    }).filter(idea => idea.title !== 'Unknown Idea')
}

export function ContentGapAnalyzerResultsView({ results, locale }: { results: string[], locale: string }) {
    const ideas = useMemo(() => parseGapAnalysis(results[0] || ''), [results])

    const handleDownload = () => {
        const lines = [
            `CONTENT GAP ANALYSIS — ViralHighlight`,
            `\n--- UNDEREXPLORED IDEAS IN YOUR NICHE ---`,
            ...ideas.map((idea, i) => (
                `\n${i + 1}. ${idea.title}\n   Why it works: ${idea.reason}\n   Est. Traffic: ${idea.traffic.toUpperCase()} | Est. Engagement: ${idea.engagement.toUpperCase()}`
            )),
        ]
        const blob = new Blob([lines.join('\n')], { type: 'text/plain' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'content-gap-ideas.txt'
        a.click()
        URL.revokeObjectURL(url)
    }

    const getScoreBadge = (type: string, value: string) => {
        const isHigh = value.includes('high') || value.includes('alto')

        return (
            <div className={cn(
                "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider",
                isHigh ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"
            )}>
                {type === 'traffic' ? <Search className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                {value} {type}
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Header / Download */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div>
                    <h3 className="text-lg font-bold text-slate-900 border-l-4 border-emerald-500 pl-3 flex items-center gap-2">
                        <Rocket className="h-5 w-5 text-emerald-500" />
                        {locale === 'es' ? 'Oportunidades Encontradas' : 'Market Opportunities Found'}
                    </h3>
                    <p className="text-sm text-slate-500 mt-1 ml-4">
                        {locale === 'es' ? 'Ideas con alta demanda y poca competencia en tu nicho.' : 'High-demand ideas with low competition in your niche.'}
                    </p>
                </div>
                <button
                    onClick={handleDownload}
                    className="flex-shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 transition"
                >
                    <Download className="h-4 w-4" />
                    {locale === 'es' ? 'Guardar Ideas' : 'Save Ideas'}
                </button>
            </div>

            {/* Gap List */}
            <div className="grid gap-4">
                {ideas.length > 0 ? ideas.map((idea, i) => (
                    <div key={i} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">

                        {/* Decorative background accent */}
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />

                        <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="flex-shrink-0 h-6 w-6 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs">
                                        {i + 1}
                                    </div>
                                    <h4 className="font-bold text-slate-900 text-base">{idea.title}</h4>
                                </div>
                                <p className="text-slate-600 text-sm ml-9 leading-relaxed">
                                    <span className="font-semibold text-slate-800">{locale === 'es' ? 'Por qué funciona:' : 'Why it works:'}</span> {idea.reason}
                                </p>
                            </div>

                            <div className="flex flex-row md:flex-col gap-2 ml-9 md:ml-0 md:items-end">
                                {getScoreBadge('traffic', idea.traffic)}
                                {getScoreBadge('engagement', idea.engagement)}
                            </div>
                        </div>
                    </div>
                )) : (
                    <div className="rounded-xl border border-slate-200 border-dashed p-8 text-center text-slate-500 bg-white">
                        {locale === 'es' ? 'Genera ideas para ver los resultados aquí.' : 'Generate ideas to see the output here.'}
                    </div>
                )}
            </div>
        </div>
    )
}
