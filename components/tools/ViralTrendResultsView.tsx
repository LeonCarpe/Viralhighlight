'use client'

import { useMemo, useState } from 'react'
import { TrendingUp, Copy, Check, Hash, Video, Layers } from 'lucide-react'
import { cn } from '@/lib/utils'

interface TrendItem {
    type: 'video_idea' | 'hashtag' | 'format'
    title: string
    hashtags: string
    virality: number
    why: string
}

function parseTrend(raw: string): TrendItem {
    const get = (key: string) => {
        const match = raw.match(new RegExp(`${key}:\\s*(.+)`))
        return match ? match[1].trim() : ''
    }
    const virality = Math.min(10, Math.max(1, parseInt(get('virality'), 10) || 5))
    const typeRaw = get('type').toLowerCase()
    const type: TrendItem['type'] = typeRaw.includes('hash') ? 'hashtag' : typeRaw.includes('format') ? 'format' : 'video_idea'
    return { type, title: get('title'), hashtags: get('hashtags'), virality, why: get('why') }
}

const typeConfig = {
    video_idea: { icon: Video, label: 'Video Idea', labelEs: 'Idea de Vídeo', color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200' },
    hashtag: { icon: Hash, label: 'Hashtag', labelEs: 'Hashtag', color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-200' },
    format: { icon: Layers, label: 'Format', labelEs: 'Formato', color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200' },
}

function ViralityMeter({ score }: { score: number }) {
    const color = score >= 9 ? 'bg-rose-500' : score >= 7 ? 'bg-orange-400' : score >= 5 ? 'bg-amber-400' : 'bg-slate-300'
    return (
        <div className="flex items-center gap-2">
            <div className="flex h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                <div className={cn("h-full rounded-full transition-all", color)} style={{ width: `${score * 10}%` }} />
            </div>
            <span className="w-10 text-right text-xs font-bold tabular-nums text-slate-600">{score}/10</span>
        </div>
    )
}

export function ViralTrendResultsView({ results, locale }: { results: string[], locale: string }) {
    const [copied, setCopied] = useState<number | null>(null)

    const trends = useMemo(() =>
        results.map(parseTrend)
            .filter(t => t.title)
            .sort((a, b) => b.virality - a.virality),
        [results]
    )

    const handleCopy = async (item: TrendItem, i: number) => {
        const text = `${item.title}\n${item.hashtags}`
        await navigator.clipboard.writeText(text)
        setCopied(i)
        setTimeout(() => setCopied(null), 2000)
    }

    const hotCount = trends.filter(t => t.virality >= 8).length

    return (
        <div className="space-y-4">
            {/* Header banner */}
            <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-rose-800">
                    <TrendingUp className="h-4 w-4" />
                    {locale === 'es'
                        ? `${hotCount} tendencias en fase explosiva ahora mismo 🔥`
                        : `${hotCount} trends in explosive phase right now 🔥`}
                </div>
                <span className="text-xs text-rose-600">
                    {locale === 'es' ? 'Ordenado por viralidad' : 'Sorted by virality'}
                </span>
            </div>

            {/* Trend cards */}
            <div className="space-y-3">
                {trends.map((item, i) => {
                    const cfg = typeConfig[item.type]
                    const IconComp = cfg.icon
                    const isTop = i === 0

                    return (
                        <div
                            key={i}
                            className={cn(
                                "group relative rounded-xl border bg-white p-5 shadow-sm transition-all hover:shadow-md",
                                isTop ? "border-rose-300 ring-1 ring-rose-500/20" : "border-slate-200"
                            )}
                        >
                            {isTop && (
                                <div className="absolute -top-2.5 left-4 flex items-center gap-1 rounded-full bg-rose-500 px-3 py-0.5 text-xs font-bold text-white shadow">
                                    🔥 {locale === 'es' ? 'Más viral ahora' : 'Most viral now'}
                                </div>
                            )}

                            <div className="flex items-start justify-between gap-3">
                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                    {/* Type badge */}
                                    <div className={cn("mt-0.5 flex-shrink-0 flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-bold", cfg.bg, cfg.border, cfg.color)}>
                                        <IconComp className="h-3 w-3" />
                                        {locale === 'es' ? cfg.labelEs : cfg.label}
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <p className="font-bold text-slate-900 leading-tight truncate">{item.title}</p>
                                        {item.hashtags && (
                                            <p className="mt-1 text-xs text-slate-400 font-mono truncate">{item.hashtags}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Copy button */}
                                <button
                                    onClick={() => handleCopy(item, i)}
                                    className={cn(
                                        "flex-shrink-0 flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all",
                                        copied === i
                                            ? "border-green-300 bg-green-50 text-green-700"
                                            : "border-slate-200 bg-slate-50 text-slate-600 hover:border-brand-300 hover:text-brand-600"
                                    )}
                                >
                                    {copied === i ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                                    {copied === i
                                        ? (locale === 'es' ? '¡Copiado!' : 'Copied!')
                                        : (locale === 'es' ? 'Copiar' : 'Copy')}
                                </button>
                            </div>

                            {/* Virality meter + reason */}
                            <div className="mt-4 space-y-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                        {locale === 'es' ? 'Nivel viral' : 'Viral score'}
                                    </span>
                                </div>
                                <ViralityMeter score={item.virality} />
                                <p className="text-xs text-slate-500 leading-relaxed">{item.why}</p>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
