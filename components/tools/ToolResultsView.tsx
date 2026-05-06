'use client'

import dynamic from 'next/dynamic'

const RESULT_VIEWS: Record<string, React.ComponentType<{ results: string[]; locale: string }>> = {
    'hashtag-generator': dynamic(() => import('./HashtagResultsView').then(m => ({ default: m.HashtagResultsView }))),
    'best-posting-time': dynamic(() => import('./BestPostingTimeResultsView').then(m => ({ default: m.BestPostingTimeResultsView }))),
    'niche-finder': dynamic(() => import('./NicheFinderResultsView').then(m => ({ default: m.NicheFinderResultsView }))),
    'viral-trend-detector': dynamic(() => import('./ViralTrendResultsView').then(m => ({ default: m.ViralTrendResultsView }))),
    'profile-analyzer': dynamic(() => import('./ProfileAnalyzerResultsView').then(m => ({ default: m.ProfileAnalyzerResultsView }))),
    'viral-video-analyzer': dynamic(() => import('./ViralVideoAnalyzerResultsView').then(m => ({ default: m.ViralVideoAnalyzerResultsView }))),
    'competitor-analyzer': dynamic(() => import('./CompetitorAnalyzerResultsView').then(m => ({ default: m.CompetitorAnalyzerResultsView }))),
    'video-predictor': dynamic(() => import('./VideoPredictorResultsView').then(m => ({ default: m.VideoPredictorResultsView }))),
    'content-gap-analyzer': dynamic(() => import('./ContentGapAnalyzerResultsView').then(m => ({ default: m.ContentGapAnalyzerResultsView }))),
    'bio-generator': dynamic(() => import('./BioGeneratorResultsView').then(m => ({ default: m.BioGeneratorResultsView }))),
    'username-generator': dynamic(() => import('./UsernameGeneratorResultsView').then(m => ({ default: m.UsernameGeneratorResultsView }))),
    'emoji-generator': dynamic(() => import('./EmojiGeneratorResultsView').then(m => ({ default: m.EmojiGeneratorResultsView }))),
    'cta-generator': dynamic(() => import('./CtaGeneratorResultsView').then(m => ({ default: m.CtaGeneratorResultsView }))),
}

interface ToolResultsViewProps {
    slug: string
    results: string[]
    locale: string
    copiedIndex: number | null
    onCopy: (text: string, index: number) => void
    copyLabel: string
    copiedLabel: string
    generationId?: number | null
}

export function ToolResultsView({
    slug,
    results,
    locale,
    copiedIndex,
    onCopy,
    copyLabel,
    copiedLabel,
    generationId,
}: ToolResultsViewProps) {
    const SpecializedView = RESULT_VIEWS[slug]

    if (SpecializedView) {
        return <SpecializedView results={results} locale={locale} />
    }

    // Default result card rendering
    return <DefaultResultCards
        slug={slug}
        results={results}
        locale={locale}
        copiedIndex={copiedIndex}
        onCopy={onCopy}
        copyLabel={copyLabel}
        copiedLabel={copiedLabel}
        generationId={generationId}
    />
}

// Lazy import icons only when needed
import { Copy, Check, ThumbsUp, ThumbsDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useTranslations } from 'next-intl'
import { useState } from 'react'

function DefaultResultCards({
    slug,
    results,
    locale,
    copiedIndex,
    onCopy,
    copyLabel,
    copiedLabel,
    generationId,
}: Omit<ToolResultsViewProps, 'slug'> & { slug: string }) {
    const t = useTranslations('tool_ui')
    const [ratings, setRatings] = useState<Record<number, 1 | -1>>({})
    const [ratingLoading, setRatingLoading] = useState(false)

    const handleRate = async (rating: 1 | -1) => {
        if (!generationId) return

        setRatingLoading(true)
        try {
            const res = await fetch('/api/tools/rate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ generationId, rating }),
            })

            if (res.ok) {
                setRatings(r => ({ ...r, [generationId]: rating }))
            }
        } catch (err) {
            console.error('Rating failed:', err)
        } finally {
            setRatingLoading(false)
        }
    }

    return (
        <div className="space-y-4">
            {results.map((item, i) => {
                const highlightTopResult = slug === 'title-generator' && i < 2

                return (
                    <div
                        key={i}
                        className={cn(
                            "group relative overflow-hidden rounded-xl border bg-white p-5 transition-all",
                            highlightTopResult
                                ? "border-brand-300 shadow-md ring-1 ring-brand-500/10"
                                : "border-slate-200 shadow-sm hover:border-brand-300 hover:shadow-md"
                        )}
                    >
                        <div className="mb-3 flex items-center gap-2">
                            {highlightTopResult ? (
                                <span className="inline-flex items-center gap-1 rounded-md bg-brand-100 px-2 py-1 text-xs font-bold text-brand-700 border border-brand-200">
                                    {t('top_pick')}
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1 rounded-md bg-green-50 px-2 py-1 text-xs font-semibold text-green-700 border border-green-100">
                                    {t('high_potential')}
                                </span>
                            )}
                        </div>

                        <div className="pr-20 leading-relaxed whitespace-pre-wrap">
                            {slug === 'video-ideas' ? (
                                <>
                                    <h3 className="font-bold text-slate-900 text-lg mb-1">{item.split('\n')[0]}</h3>
                                    <p className="text-slate-600 text-base">{item.split('\n').slice(1).join('\n')}</p>
                                </>
                            ) : slug === 'script-generator' ? (
                                <div className="space-y-4">
                                    {item.split('\n\n').map((paragraph, pIdx) => {
                                        if (!paragraph.trim()) return null
                                        const isHook = pIdx === 0
                                        return (
                                            <p key={pIdx} className={cn(
                                                "text-slate-800 text-base leading-relaxed",
                                                isHook && "font-bold text-lg bg-indigo-50 border-l-4 border-indigo-500 pl-3 py-1"
                                            )}>
                                                {paragraph}
                                            </p>
                                        )
                                    })}
                                </div>
                            ) : (
                                <p className={cn(
                                    "text-slate-900",
                                    slug === 'title-generator' ? "font-bold text-xl" : "text-base font-medium"
                                )}>
                                    {item}
                                </p>
                            )}
                        </div>

                        <div className="mt-4 border-t border-slate-100 pt-3 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <p className="text-xs text-slate-500">
                                    {t('retention_tip')}
                                </p>
                                {generationId && (
                                    <div className="flex gap-1">
                                        <button
                                            onClick={() => handleRate(1)}
                                            disabled={ratingLoading}
                                            className={cn(
                                                'flex items-center gap-1 p-1.5 rounded transition-colors',
                                                ratings[generationId] === 1
                                                    ? 'text-green-600 bg-green-50'
                                                    : 'text-slate-400 hover:text-green-600 hover:bg-green-50'
                                            )}
                                            title="Liked"
                                        >
                                            <ThumbsUp size={14} />
                                        </button>
                                        <button
                                            onClick={() => handleRate(-1)}
                                            disabled={ratingLoading}
                                            className={cn(
                                                'flex items-center gap-1 p-1.5 rounded transition-colors',
                                                ratings[generationId] === -1
                                                    ? 'text-red-600 bg-red-50'
                                                    : 'text-slate-400 hover:text-red-600 hover:bg-red-50'
                                            )}
                                            title="Disliked"
                                        >
                                            <ThumbsDown size={14} />
                                        </button>
                                    </div>
                                )}
                            </div>

                            <button
                                onClick={() => onCopy(item, i)}
                                className={cn(
                                    'absolute right-4 top-4 flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-all shadow-sm border',
                                    copiedIndex === i
                                        ? 'border-green-200 bg-green-100 text-green-700'
                                        : 'border-slate-200 bg-white text-slate-700 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700'
                                )}
                            >
                                {copiedIndex === i ? (
                                    <>
                                        <Check className="h-4 w-4" aria-hidden="true" />
                                        {copiedLabel}
                                    </>
                                ) : (
                                    <>
                                        <Copy className="h-4 w-4" aria-hidden="true" />
                                        {copyLabel}
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                )
            })}
        </div>
    )
}
