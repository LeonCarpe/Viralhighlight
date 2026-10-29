'use client'

import { useMemo, useState } from 'react'
import { Lightbulb, Copy, Check, Hash, Video, Layers } from 'lucide-react'

interface TrendItem {
    type: 'video_idea' | 'hashtag' | 'format'
    title: string
    hashtags: string
    source: string
    why: string
}

function parseTrend(raw: string): TrendItem {
    const get = (key: string) => {
        const match = raw.match(new RegExp(`${key}:\\s*(.+)`))
        return match ? match[1].trim() : ''
    }
    const typeRaw = get('type').toLowerCase()
    const type: TrendItem['type'] = typeRaw.includes('hash')
        ? 'hashtag'
        : typeRaw.includes('format')
          ? 'format'
          : 'video_idea'
    return { type, title: get('title'), hashtags: get('hashtags'), source: get('source'), why: get('why') }
}

const typeConfig = {
    video_idea: {
        icon: Video,
        label: 'Video Idea',
        labelEs: 'Idea de Vídeo',
        color: 'text-blue-600',
        bg: 'bg-blue-50',
        border: 'border-blue-200',
    },
    hashtag: {
        icon: Hash,
        label: 'Hashtag',
        labelEs: 'Hashtag',
        color: 'text-purple-600',
        bg: 'bg-purple-50',
        border: 'border-purple-200',
    },
    format: {
        icon: Layers,
        label: 'Format',
        labelEs: 'Formato',
        color: 'text-emerald-600',
        bg: 'bg-emerald-50',
        border: 'border-emerald-200',
    },
}

export function ViralTrendResultsView({ results, locale }: { results: string[]; locale: string }) {
    const [copied, setCopied] = useState<number | null>(null)

    const ideas = useMemo(() => results.map(parseTrend).filter(t => t.title), [results])

    const handleCopy = async (item: TrendItem, i: number) => {
        const text = `${item.title}\n${item.hashtags}`
        await navigator.clipboard.writeText(text)
        setCopied(i)
        setTimeout(() => setCopied(null), 2000)
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700">
                <Lightbulb className="h-4 w-4" />
                {locale === 'es'
                    ? `${ideas.length} ideas basadas en posts virales recientes de nuestra base de datos`
                    : `${ideas.length} ideas based on recent viral posts from our database`}
            </div>

            <div className="space-y-3">
                {ideas.map((item, i) => {
                    const cfg = typeConfig[item.type]
                    const IconComp = cfg.icon

                    return (
                        <div
                            key={i}
                            className="group relative rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:shadow-md"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                    <div
                                        className={`mt-0.5 flex-shrink-0 flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-bold ${cfg.bg} ${cfg.border} ${cfg.color}`}
                                    >
                                        <IconComp className="h-3 w-3" />
                                        {locale === 'es' ? cfg.labelEs : cfg.label}
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <p className="font-bold text-slate-900 leading-tight">{item.title}</p>
                                        {item.hashtags && (
                                            <p className="mt-1 text-xs text-slate-400 font-mono truncate">
                                                {item.hashtags}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <button
                                    onClick={() => handleCopy(item, i)}
                                    className={`flex-shrink-0 flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all ${
                                        copied === i
                                            ? 'border-green-300 bg-green-50 text-green-700'
                                            : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-brand-300 hover:text-brand-600'
                                    }`}
                                >
                                    {copied === i ? (
                                        <Check className="h-3.5 w-3.5" />
                                    ) : (
                                        <Copy className="h-3.5 w-3.5" />
                                    )}
                                    {copied === i
                                        ? locale === 'es'
                                            ? '¡Copiado!'
                                            : 'Copied!'
                                        : locale === 'es'
                                          ? 'Copiar'
                                          : 'Copy'}
                                </button>
                            </div>

                            <div className="mt-4 space-y-2">
                                {item.source && (
                                    <p className="text-xs text-slate-400">
                                        <span className="font-semibold uppercase tracking-wider">
                                            {locale === 'es' ? 'Basado en' : 'Based on'}:{' '}
                                        </span>
                                        {item.source}
                                    </p>
                                )}
                                <p className="text-xs text-slate-500 leading-relaxed">{item.why}</p>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
