'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import {
    X, Zap, BarChart2, TrendingUp, Eye, Users,
    Sparkles, Copy, Check, ChevronDown, ChevronUp, Lightbulb
} from 'lucide-react'
import TrendScoreBadge from './TrendScoreBadge'
import type { DetectedTrend, HookTrend, FormatTrend, TopicTrend } from '@/lib/trend-engine/types'

type AnyTrend = DetectedTrend | HookTrend | FormatTrend | TopicTrend

function formatNum(n: number): string {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
    if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`
    return String(n)
}

function getTrendInfo(trend: AnyTrend): {
    title: string
    description: string
    whyEmerging: string
    actionableInsight: string
    hooks: string[]
    trendType: 'hook' | 'format' | 'topic' | 'combined'
} {
    if ('template' in trend) {
        return {
            title: trend.template,
            description: trend.description,
            whyEmerging: trend.whyItWorks,
            actionableInsight: `Use the "${trend.template}" pattern in your next post. Start with the hook, then deliver the value your audience expects.`,
            hooks: trend.examples,
            trendType: 'hook',
        }
    }
    if ('formats' in trend) {
        return {
            title: trend.name,
            description: trend.description,
            whyEmerging: trend.whyItWorks,
            actionableInsight: `Adopt the "${trend.name}" format in your next video. This format is seeing ${trend.growthRate}% growth.`,
            hooks: trend.exampleHooks,
            trendType: 'format',
        }
    }
    if ('relatedHashtags' in trend) {
        return {
            title: trend.topic,
            description: trend.description,
            whyEmerging: `This topic cluster is averaging ${trend.avgEngagementRate}% engagement rate across ${trend.postCount} tracked posts, with ${formatNum(trend.totalViews)} combined views.`,
            actionableInsight: `Create content around "${trend.topic}" using the related hashtags. The ${trend.growthRate}% growth rate suggests early-mover advantage.`,
            hooks: trend.exampleHooks,
            trendType: 'topic',
        }
    }
    // DetectedTrend (combined)
    return {
        title: (trend as DetectedTrend).name,
        description: (trend as DetectedTrend).description,
        whyEmerging: (trend as DetectedTrend).whyEmerging,
        actionableInsight: (trend as DetectedTrend).actionableInsight,
        hooks: (trend as DetectedTrend).topHooks,
        trendType: 'combined',
    }
}

interface GeneratedIdeas {
    hooks: string[]
    videoIdeas: string[]
    scriptOutline: string
}

interface Props {
    trend: AnyTrend | null
    onClose: () => void
}

export default function TrendDetailModal({ trend, onClose }: Props) {
    const tx = useTranslations('trend_ui.detail_modal')
    const [niche, setNiche] = useState('')
    const [loading, setLoading] = useState(false)
    const [ideas, setIdeas] = useState<GeneratedIdeas | null>(null)
    const [error, setError] = useState('')
    const [copiedIdx, setCopiedIdx] = useState<number | null>(null)
    const [showScript, setShowScript] = useState(false)

    if (!trend) return null

    const info = getTrendInfo(trend)

    async function generateIdeas() {
        if (!niche.trim() || !trend) return
        setLoading(true); setError(''); setIdeas(null)

        try {
            const res = await fetch('/api/trend-engine/generate-ideas', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ trendId: trend.id, trendType: info.trendType, userNiche: niche }),
            })
            if (!res.ok) {
                setError(ideasErrorMessage(tx, res.status))
                return
            }
            setIdeas(await res.json())
        } catch {
            setError(ideasErrorMessage(tx))
        } finally {
            setLoading(false)
        }
    }

    function copy(text: string, idx: number) {
        navigator.clipboard.writeText(text)
        setCopiedIdx(idx)
        setTimeout(() => setCopiedIdx(null), 1500)
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
            onClick={e => { if (e.target === e.currentTarget) onClose() }}
            role="dialog"
            aria-modal="true"
        >
            <div className="bg-white w-full sm:max-w-2xl sm:rounded-3xl rounded-t-3xl max-h-[95vh] overflow-y-auto shadow-2xl">
                {/* Header */}
                <div className="sticky top-0 bg-white/90 backdrop-blur-sm border-b border-slate-100 px-5 py-4 flex items-start justify-between gap-3 z-10">
                    <div>
                        <TrendScoreBadge score={trend.trendScore} status={trend.status} />
                        <h2 className="text-base font-bold text-slate-900 mt-2 leading-snug">{info.title}</h2>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 flex-shrink-0 transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-5 space-y-5">
                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-3">
                        {[
                            { icon: <Eye className="w-4 h-4 text-slate-400" />, label: tx('total_views'), value: formatNum(trend.totalViews) },
                            { icon: <Users className="w-4 h-4 text-slate-400" />, label: tx('posts'), value: trend.postCount.toString() },
                            { icon: <TrendingUp className="w-4 h-4 text-emerald-500" />, label: tx('growth'), value: `+${trend.growthRate}%` },
                        ].map(({ icon, label, value }) => (
                            <div key={label} className="bg-slate-50 rounded-xl border border-slate-100 p-3 flex flex-col items-center text-center">
                                {icon}
                                <span className="text-sm font-bold text-slate-800 mt-1">{value}</span>
                                <span className="text-[10px] text-slate-400">{label}</span>
                            </div>
                        ))}
                    </div>

                    {/* Description */}
                    <p className="text-sm text-slate-600 leading-relaxed">{info.description}</p>

                    {/* Why emerging */}
                    <div className="bg-amber-50 rounded-2xl border border-amber-100 p-4">
                        <p className="text-xs font-black uppercase tracking-wider text-amber-600 flex items-center gap-1.5 mb-2">
                            <Zap className="w-3.5 h-3.5" /> {tx('why_it_s_emerging')}
                        </p>
                        <p className="text-sm text-amber-900 leading-relaxed">{info.whyEmerging}</p>
                    </div>

                    {/* Actionable insight */}
                    <div className="bg-brand-50 rounded-2xl border border-brand-100 p-4">
                        <p className="text-xs font-black uppercase tracking-wider text-brand-600 flex items-center gap-1.5 mb-2">
                            <Lightbulb className="w-3.5 h-3.5" /> {tx('your_action')}
                        </p>
                        <p className="text-sm text-brand-900 leading-relaxed">{info.actionableInsight}</p>
                    </div>

                    {/* Top hooks */}
                    {info.hooks.length > 0 && (
                        <div>
                            <p className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-3">
                                <BarChart2 className="w-3.5 h-3.5" /> {tx('top_performing_hooks')}
                            </p>
                            <div className="space-y-2">
                                {info.hooks.map((h, i) => (
                                    <button
                                        key={i}
                                        onClick={() => copy(h, i)}
                                        className="w-full flex items-start gap-2 bg-slate-50 hover:bg-brand-50 border border-slate-100 hover:border-brand-200 rounded-xl px-3 py-2.5 transition-colors group text-left"
                                    >
                                        <span className="flex-1 text-xs text-slate-700 group-hover:text-brand-800 font-medium leading-snug">
                                            &ldquo;{h}&rdquo;
                                        </span>
                                        {copiedIdx === i
                                            ? <Check className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                                            : <Copy className="w-3.5 h-3.5 text-slate-300 group-hover:text-brand-400 flex-shrink-0" />}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Niches */}
                    <div>
                        <p className="text-xs font-black uppercase tracking-wider text-slate-400 mb-2">{tx('niches_where_it_appears')}</p>
                        <div className="flex flex-wrap gap-1.5">
                            {trend.niches.map(n => (
                                <span key={n} className="text-xs font-semibold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full capitalize">{n}</span>
                            ))}
                        </div>
                    </div>

                    {/* Idea Generator */}
                    <div className="bg-gradient-to-br from-brand-50 to-purple-50 rounded-2xl border border-brand-100 p-4">
                        <p className="text-sm font-black text-slate-900 flex items-center gap-2 mb-1">
                            <Sparkles className="w-4 h-4 text-brand-500" />
                            {tx('generate_ideas_for_your_niche')}
                        </p>
                        <p className="text-xs text-slate-500 mb-3">{tx('get_hooks_video_ideas_and_a')}</p>
                        <div className="flex gap-2 mb-3">
                            <input
                                type="text"
                                placeholder={tx('your_niche_e_g_fitness_finance')}
                                value={niche}
                                onChange={e => setNiche(e.target.value)}
                                onKeyDown={e => { if (e.key === 'Enter') generateIdeas() }}
                                className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-400 bg-white"
                                maxLength={200}
                            />
                            <button
                                onClick={generateIdeas}
                                disabled={loading || !niche.trim()}
                                className="px-4 py-2 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white text-sm font-bold rounded-xl transition-colors"
                            >
                                {loading ? '...' : tx('generate')}
                            </button>
                        </div>

                        {error && <p className="text-xs text-rose-600 mb-2">{error}</p>}

                        {ideas && (
                            <div className="space-y-4 mt-4">
                                {/* Hook ideas */}
                                <div>
                                    <p className="text-xs font-black uppercase tracking-wider text-slate-500 mb-2">{tx('n5_hook_ideas')}</p>
                                    <ul className="space-y-2">
                                        {ideas.hooks.map((hook, i) => (
                                            <li key={i} className="flex items-start gap-2 bg-white rounded-xl border border-slate-100 p-3">
                                                <span className="w-5 h-5 bg-brand-100 text-brand-700 text-[10px] font-black rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</span>
                                                <p className="text-sm text-slate-800 flex-1 leading-snug">{hook}</p>
                                                <button onClick={() => copy(hook, 100 + i)} className="flex-shrink-0 p-1 rounded text-slate-300 hover:text-brand-500 transition-colors">
                                                    {copiedIdx === 100 + i ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                {/* Video ideas */}
                                <div>
                                    <p className="text-xs font-black uppercase tracking-wider text-slate-500 mb-2">{tx('n3_video_ideas')}</p>
                                    <ul className="space-y-2">
                                        {ideas.videoIdeas.map((idea, i) => (
                                            <li key={i} className="flex items-start gap-2 bg-white rounded-xl border border-slate-100 p-3">
                                                <span className="w-5 h-5 bg-purple-100 text-purple-700 text-[10px] font-black rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</span>
                                                <p className="text-sm text-slate-800 flex-1 leading-snug">{idea}</p>
                                                <button onClick={() => copy(idea, 200 + i)} className="flex-shrink-0 p-1 rounded text-slate-300 hover:text-brand-500 transition-colors">
                                                    {copiedIdx === 200 + i ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                {/* Script outline */}
                                <div>
                                    <button
                                        onClick={() => setShowScript(s => !s)}
                                        className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-500 mb-2 hover:text-slate-700"
                                    >
                                        {tx('script_outline')}
                                        {showScript ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                                    </button>
                                    {showScript && (
                                        <div className="relative bg-white rounded-xl border border-slate-100 p-3">
                                            <pre className="text-xs text-slate-700 whitespace-pre-wrap font-sans leading-relaxed">{ideas.scriptOutline}</pre>
                                            <button onClick={() => copy(ideas.scriptOutline, 999)} className="absolute top-2 right-2 p-1 rounded text-slate-300 hover:text-brand-500">
                                                {copiedIdx === 999 ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

function ideasErrorMessage(tx: (key: string) => string, status?: number): string {
    if (status === 401) return tx('sign_in_to_generate_ideas')
    if (status === 429) return tx('not_enough_credits_upgrade_to_pro')
    return tx('failed_to_generate_ideas_please_try')
}
