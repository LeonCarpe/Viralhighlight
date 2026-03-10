'use client'

import { useMemo } from 'react'
import { TrendingUp, Target, Lightbulb, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'

interface NicheData {
    name: string
    trend: number
    competition: 'Low' | 'Medium' | 'High'
    idea: string
    why: string
}

function parseNiche(raw: string): NicheData {
    const get = (key: string) => {
        const match = raw.match(new RegExp(`${key}:\\s*(.+)`))
        return match ? match[1].trim() : ''
    }
    const trend = parseInt(get('trend'), 10) || 5
    const comp = get('competition')
    const competition: 'Low' | 'Medium' | 'High' =
        comp === 'Low' || comp === 'Baja' ? 'Low'
            : comp === 'High' || comp === 'Alta' ? 'High'
                : 'Medium'
    return {
        name: get('name'),
        trend: Math.min(10, Math.max(1, trend)),
        competition,
        idea: get('idea'),
        why: get('why'),
    }
}

const competitionConfig = {
    Low: { label: 'Low Competition', labelEs: 'Baja Competencia', color: 'text-green-700', bg: 'bg-green-50', border: 'border-green-200', dot: 'bg-green-500' },
    Medium: { label: 'Medium', labelEs: 'Media', color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200', dot: 'bg-amber-400' },
    High: { label: 'High', labelEs: 'Alta', color: 'text-red-700', bg: 'bg-red-50', border: 'border-red-200', dot: 'bg-red-500' },
}

function TrendBar({ score }: { score: number }) {
    return (
        <div className="flex items-center gap-2">
            <div className="flex gap-0.5">
                {Array.from({ length: 10 }).map((_, i) => (
                    <div
                        key={i}
                        className={cn(
                            "h-2 w-2.5 rounded-sm transition-all",
                            i < score
                                ? score >= 8 ? "bg-green-500" : score >= 5 ? "bg-amber-400" : "bg-slate-300"
                                : "bg-slate-100"
                        )}
                    />
                ))}
            </div>
            <span className="text-xs font-bold text-slate-500">{score}/10</span>
        </div>
    )
}

export function NicheFinderResultsView({ results, locale }: { results: string[], locale: string }) {
    const niches = useMemo(() => results.map(parseNiche).filter(n => n.name), [results])

    // Sort: Low competition first, then by trend score desc
    const sorted = useMemo(() => [...niches].sort((a, b) => {
        const compOrder = { Low: 0, Medium: 1, High: 2 }
        if (compOrder[a.competition] !== compOrder[b.competition]) {
            return compOrder[a.competition] - compOrder[b.competition]
        }
        return b.trend - a.trend
    }), [niches])

    return (
        <div className="space-y-4">
            {/* Header tip */}
            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                <Target className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-600" />
                <p className="text-sm text-amber-900 leading-relaxed">
                    {locale === 'es'
                        ? 'Nichos ordenados por menor competencia primero. Los marcados en verde son los más oportunos para empezar hoy.'
                        : 'Niches sorted by lowest competition first. Green ones are the best opportunities to start today.'}
                </p>
            </div>

            {/* Niche cards */}
            <div className="space-y-3">
                {sorted.map((niche, i) => {
                    const comp = competitionConfig[niche.competition]
                    const isTopPick = niche.competition === 'Low' && i === 0
                    return (
                        <div
                            key={i}
                            className={cn(
                                "relative rounded-xl border bg-white p-5 shadow-sm transition-all hover:shadow-md",
                                isTopPick ? "border-green-300 ring-1 ring-green-500/20" : "border-slate-200"
                            )}
                        >
                            {isTopPick && (
                                <div className="absolute -top-2.5 left-4 flex items-center gap-1 rounded-full bg-green-500 px-3 py-0.5 text-xs font-bold text-white shadow-sm">
                                    <Zap className="h-3 w-3" />
                                    {locale === 'es' ? 'Mejor oportunidad' : 'Best opportunity'}
                                </div>
                            )}

                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-bold text-slate-900 text-base leading-tight">{niche.name}</h3>
                                    <p className="mt-1 text-sm text-slate-500 leading-relaxed">{niche.why}</p>
                                </div>
                                {/* Competition badge */}
                                <div className={cn(
                                    "flex-shrink-0 self-start flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold",
                                    comp.bg, comp.border, comp.color
                                )}>
                                    <div className={cn("h-1.5 w-1.5 rounded-full", comp.dot)} />
                                    {locale === 'es' ? comp.labelEs : comp.label}
                                </div>
                            </div>

                            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                {/* Trend score */}
                                <div>
                                    <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                                        <TrendingUp className="h-3 w-3" />
                                        {locale === 'es' ? 'Tendencia' : 'Trend Score'}
                                    </p>
                                    <TrendBar score={niche.trend} />
                                </div>

                                {/* Content idea */}
                                <div>
                                    <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                                        <Lightbulb className="h-3 w-3" />
                                        {locale === 'es' ? 'Idea de contenido' : 'Content Idea'}
                                    </p>
                                    <p className="text-sm text-slate-700 leading-snug">{niche.idea}</p>
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
