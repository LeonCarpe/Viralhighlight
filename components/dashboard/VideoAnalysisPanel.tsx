'use client'

import { useState } from 'react'
import { useTranslations, useLocale } from 'next-intl'
import {
    X, Zap, TrendingUp, Brain, Copy, Check, Lightbulb, BarChart2,
    ExternalLink, ChevronDown, ChevronUp, Film
} from 'lucide-react'
import type { ScoredPost } from '@/lib/viral-analysis'
import type { HookAnalysis } from '@/lib/hook-detection'
import type { ScriptStructure } from '@/lib/script-analysis'
import type { ContentIdea } from '@/app/api/viral-radar/generate-ideas/route'
import ScriptExtractorModal, { type VideoData } from './ScriptExtractorModal'

interface Props {
    post: ScoredPost
    onClose: () => void
}

function CopyButton({ text, label }: { text: string; label?: string }) {
    const t = useTranslations('viral_radar')
    const [copied, setCopied] = useState(false)
    async function copy() {
        await navigator.clipboard.writeText(text)
        setCopied(true)
        setTimeout(() => setCopied(false), 1800)
    }
    return (
        <button
            onClick={copy}
            className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 hover:text-brand-600 transition-colors"
        >
            {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
            {label ?? (copied ? t('copied') : t('copy'))}
        </button>
    )
}

function ScoreRing({ score }: { score: number }) {
    const color = score >= 70 ? 'text-rose-500' : score >= 45 ? 'text-amber-500' : 'text-slate-400'
    return (
        <div className={`text-3xl font-black ${color}`}>
            {score}
            <span className="text-sm font-bold text-slate-400">/100</span>
        </div>
    )
}

function StructureStep({ step, index }: { step: string; index: number }) {
    const colors = [
        'bg-brand-100 text-brand-700 border-brand-200',
        'bg-violet-100 text-violet-700 border-violet-200',
        'bg-amber-100 text-amber-700 border-amber-200',
        'bg-emerald-100 text-emerald-700 border-emerald-200',
        'bg-rose-100 text-rose-700 border-rose-200',
        'bg-slate-100 text-slate-700 border-slate-200',
    ]
    const color = colors[index % colors.length]
    return (
        <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm font-semibold ${color}`}>
            <span className="text-xs font-black opacity-60">{index + 1}</span>
            {step}
        </div>
    )
}

export default function VideoAnalysisPanel({ post, onClose }: Props) {
    const t = useTranslations('viral_radar')
    const locale = useLocale()

    const [loadingHook, setLoadingHook] = useState(false)
    const [loadingScript, setLoadingScript] = useState(false)
    const [loadingTranscript, setLoadingTranscript] = useState(false)
    const [loadingIdeas, setLoadingIdeas] = useState(false)

    const [hook, setHook] = useState<HookAnalysis | null>(null)
    const [script, setScript] = useState<ScriptStructure | null>(null)
    const [transcriptData, setTranscriptData] = useState<{
        spoken_words: string | null
        estimated_script: string | null
        caption_text: string
        source: string
        visual_description: string | null
    } | null>(null)
    const [transcript, setTranscript] = useState<string | null>(null)
    const [transcriptSource, setTranscriptSource] = useState<string | null>(null)
    const [ideas, setIdeas] = useState<ContentIdea[] | null>(null)
    const [error, setError] = useState('')

    const [showIdeas, setShowIdeas] = useState(false)
    const [scriptModalVideo, setScriptModalVideo] = useState<VideoData | null>(null)

    async function runAnalysis() {
        if (hook && script) return
        setLoadingHook(true)
        setLoadingScript(true)
        setError('')
        try {
            const res = await fetch('/api/viral-radar/analyze-video', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    videoId: post.video_id,
                    platform: post.platform,
                    caption: post.caption,
                    views: post.views,
                    likes: post.likes,
                    comments: post.comments,
                    shares: post.shares,
                    saves: post.saves,
                    videoUrl: post.video_url,
                    thumbnail: post.thumbnail,
                    viralScore: post.viral_score,
                    locale,
                }),
            })
            const data = await res.json()
            if (!res.ok) {
                setError(data.error ?? t('error_analyze'))
                return
            }
            if (data.hook) setHook(data.hook)
            if (data.script) setScript(data.script)
        } catch {
            setError(t('error_analyze'))
        } finally {
            setLoadingHook(false)
            setLoadingScript(false)
        }
    }

    async function fetchTranscript() {
        if (transcriptData) return
        setLoadingTranscript(true)
        try {
            const res = await fetch('/api/viral-radar/transcribe-video', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    videoId: post.video_id,
                    platform: post.platform,
                    caption: post.caption,
                    videoUrl: post.video_url,   // CDN URL → enables Whisper
                    thumbnail: post.thumbnail,  // thumbnail → enables Groq vision description
                    locale,
                }),
            })
            const data = await res.json()
            if (res.ok) {
                setTranscriptData({
                    spoken_words:       data.spoken_words   ?? null,
                    estimated_script:   data.estimated_script ?? data.transcript ?? null,
                    caption_text:       data.caption || post.caption,
                    source:             data.source ?? 'ai_estimated',
                    visual_description: data.visual_description ?? null,
                })
                // backward compat for generateIdeas / openScriptModal
                setTranscript(data.spoken_words ?? data.estimated_script ?? data.transcript ?? post.caption)
                setTranscriptSource(data.source ?? 'ai_estimated')
            }
        } catch { /* non-critical */ }
        finally { setLoadingTranscript(false) }
    }

    async function generateIdeas() {
        if (ideas) { setShowIdeas(true); return }
        setLoadingIdeas(true)
        try {
            const res = await fetch('/api/viral-radar/generate-ideas', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    hookText: hook?.hook_text ?? post.caption.slice(0, 120),
                    fullContent: transcript ?? post.caption,  // full script for relevant ideas
                    viralElements: script?.viral_elements ?? [],
                    structure: script?.structure ?? [],
                    viralReasoning: script?.viral_reasoning ?? '',
                    platform: post.platform,
                    locale,
                }),
            })
            const data = await res.json()
            if (res.ok && data.ideas?.length) {
                setIdeas(data.ideas)
                setShowIdeas(true)
            }
        } catch { /* non-critical */ }
        finally { setLoadingIdeas(false) }
    }

    function openScriptModal() {
        setScriptModalVideo({
            hookText: hook?.hook_text ?? post.caption.slice(0, 150),
            fullContent: transcript ?? post.caption,  // full video script, not just hook
            contentStructure: script?.structure?.join(' → '),
            whyItWorked: script?.viral_reasoning,
            locale,
        })
    }

    const hookStrengthColor =
        (hook?.hook_strength_score ?? 0) >= 8 ? 'bg-emerald-500' :
            (hook?.hook_strength_score ?? 0) >= 6 ? 'bg-amber-500' : 'bg-slate-400'

    return (
        <>
            <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
                <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl my-8">
                    {/* Header */}
                    <div className="flex items-start justify-between p-6 border-b border-slate-100">
                        <div className="flex-1 min-w-0 pr-4">
                            <div className="flex items-center gap-2 mb-1">
                                <span className="text-xs font-black uppercase tracking-wide text-brand-500 bg-brand-50 px-2 py-0.5 rounded-full">
                                    {post.platform}
                                </span>
                                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${post.viral_status === 'high_viral' ? 'bg-rose-100 text-rose-700' :
                                    post.viral_status === 'viral' ? 'bg-orange-100 text-orange-700' :
                                        post.viral_status === 'rising' ? 'bg-amber-100 text-amber-700' :
                                            'bg-slate-100 text-slate-600'
                                    }`}>
                                    {t(`status_${post.viral_status}` as any)}
                                </span>
                            </div>
                            <p className="text-sm font-semibold text-slate-800 line-clamp-2 leading-snug">
                                {post.caption.split('\n')[0].slice(0, 100)}
                            </p>
                        </div>
                        <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors flex-shrink-0">
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="p-6 space-y-6">
                        {/* Stats bar */}
                        <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                            <ScoreRing score={post.viral_score} />
                            <div className="flex gap-6 text-center">
                                <div>
                                    <p className="text-xs text-slate-500 font-bold uppercase">{t('field_avg_views')}</p>
                                    <p className="text-sm font-black text-slate-800">{post.views.toLocaleString()}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500 font-bold uppercase">{t('metric_avg_views')}</p>
                                    <p className="text-sm font-black text-slate-800">{post.views_multiplier.toFixed(1)}x</p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500 font-bold uppercase">ER</p>
                                    <p className="text-sm font-black text-slate-800">{(post.engagement_rate * 100).toFixed(1)}%</p>
                                </div>
                            </div>
                            <a
                                href={
                                    post.platform === 'instagram' ? `https://www.instagram.com/reel/${post.video_id}/` :
                                    post.platform === 'youtube'   ? `https://www.youtube.com/watch?v=${post.video_id}` :
                                    post.video_url
                                }
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 hover:text-brand-800 bg-brand-50 hover:bg-brand-100 px-3 py-2 rounded-xl transition-colors"
                            >
                                <ExternalLink className="w-3.5 h-3.5" />
                                {t('watch_video')}
                            </a>
                        </div>

                        {/* Analyze button (initial state) */}
                        {!hook && !script && !loadingHook && (
                            <button
                                onClick={runAnalysis}
                                className="w-full py-3 rounded-xl bg-brand-600 text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-brand-700 transition-colors"
                            >
                                <Brain className="w-4 h-4" />
                                {t('analyze_this_video')} <span className="opacity-70 font-normal text-xs">(4 {t('credits')})</span>
                            </button>
                        )}

                        {(loadingHook || loadingScript) && (
                            <div className="flex items-center justify-center gap-3 py-6 text-sm text-slate-500">
                                <div className="w-4 h-4 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
                                {t('analyzing_video')}...
                            </div>
                        )}

                        {error && (
                            <p className="text-sm text-rose-600 bg-rose-50 rounded-xl px-4 py-3">{error}</p>
                        )}

                        {/* Hook */}
                        {hook && (
                            <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                    <Zap className="w-4 h-4 text-amber-500" />
                                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">{t('hook_analysis')}</h3>
                                </div>
                                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 space-y-3">
                                    <div className="flex items-start justify-between gap-2">
                                        <p className="text-sm font-semibold text-amber-900 italic leading-relaxed">
                                            "{hook.hook_text}"
                                        </p>
                                        <CopyButton text={hook.hook_text} />
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="text-xs font-bold bg-amber-200 text-amber-800 px-2 py-0.5 rounded-full capitalize">
                                            {t(`hook_type_${hook.hook_type}` as any)}
                                        </span>
                                        <div className="flex items-center gap-1.5 flex-1">
                                            <div className="h-1.5 flex-1 bg-amber-200 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full ${hookStrengthColor}`}
                                                    style={{ width: `${(hook.hook_strength_score / 10) * 100}%` }}
                                                />
                                            </div>
                                            <span className="text-xs font-black text-amber-800">{hook.hook_strength_score}/10</span>
                                        </div>
                                    </div>
                                    <p className="text-xs text-amber-700">{hook.hook_explanation}</p>
                                </div>
                            </div>
                        )}

                        {/* Script structure */}
                        {script && (
                            <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                    <BarChart2 className="w-4 h-4 text-brand-500" />
                                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">{t('script_structure')}</h3>
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    {script.structure.map((step, i) => (
                                        <StructureStep key={i} step={step} index={i} />
                                    ))}
                                </div>

                                {script.viral_elements.length > 0 && (
                                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                                        <p className="text-[10px] font-black uppercase text-slate-500 mb-2">{t('viral_elements')}</p>
                                        <div className="flex flex-wrap gap-1.5">
                                            {script.viral_elements.map((el, i) => (
                                                <span key={i} className="text-xs bg-brand-100 text-brand-700 px-2 py-0.5 rounded-full font-medium">
                                                    {el}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {script.viral_reasoning && (
                                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                                        <p className="text-[10px] font-black uppercase text-emerald-600 mb-1">{t('why_it_worked')}</p>
                                        <p className="text-sm text-emerald-800 leading-relaxed">{script.viral_reasoning}</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Transcript — button to load */}
                        {hook && !transcriptData && (
                            <button
                                onClick={fetchTranscript}
                                disabled={loadingTranscript}
                                className="flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-brand-600 transition-colors disabled:opacity-50"
                            >
                                {loadingTranscript
                                    ? <><div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" /> {t('browse_loading')}...</>
                                    : <><TrendingUp className="w-3.5 h-3.5" /> {t('browse_view_text_audio')}</>}
                            </button>
                        )}

                        {/* Three content panels */}
                        {transcriptData && (
                            <div className="space-y-3">

                                {/* 1 — Texto del post */}
                                {transcriptData.caption_text && (
                                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                                        <div className="flex items-center justify-between">
                                            <p className="text-[10px] font-black uppercase text-slate-500">
                                                📄 {t('browse_post_text')}
                                            </p>
                                            <CopyButton text={transcriptData.caption_text} />
                                        </div>
                                        <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{transcriptData.caption_text}</p>
                                    </div>
                                )}

                                {/* 2 — Visual description (Groq vision) */}
                                {transcriptData.visual_description && (
                                    <div className="rounded-xl border border-sky-200 bg-sky-50 p-4 space-y-2">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-1.5">
                                                <p className="text-[10px] font-black uppercase text-sky-600">
                                                    👁️ {t('browse_visual_description')}
                                                </p>
                                                <span className="text-[9px] bg-sky-200 text-sky-700 px-1.5 py-0.5 rounded-full font-bold">Vision AI</span>
                                            </div>
                                            <CopyButton text={transcriptData.visual_description} />
                                        </div>
                                        <p className="text-sm text-sky-900 leading-relaxed">{transcriptData.visual_description}</p>
                                    </div>
                                )}

                                {/* 3 — Palabras habladas (Whisper) */}
                                {transcriptData.spoken_words ? (
                                    <div className="rounded-xl border border-violet-200 bg-violet-50 p-4 space-y-2">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-1.5">
                                                <p className="text-[10px] font-black uppercase text-violet-600">
                                                    🎙️ {t('browse_spoken_words')}
                                                </p>
                                                <span className="text-[9px] bg-violet-200 text-violet-700 px-1.5 py-0.5 rounded-full font-bold">Whisper</span>
                                            </div>
                                            <CopyButton text={transcriptData.spoken_words} />
                                        </div>
                                        <p className="text-sm text-violet-900 leading-relaxed whitespace-pre-line">{transcriptData.spoken_words}</p>
                                    </div>
                                ) : (
                                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 flex items-center gap-2">
                                        <span className="text-base">🎙️</span>
                                        <p className="text-xs text-slate-400">
                                            {t('browse_audio_unavailable')}
                                        </p>
                                    </div>
                                )}

                                {/* 3 — Guión estimado */}
                                {transcriptData.estimated_script && (
                                    <div className="rounded-xl border border-brand-200 bg-brand-50 p-4 space-y-2">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-1.5">
                                                <p className="text-[10px] font-black uppercase text-brand-600">
                                                    🎬 {t('browse_script_acting')}
                                                </p>
                                                {transcriptData.source === 'ai_estimated' && (
                                                    <span className="text-[9px] bg-brand-100 text-brand-600 px-1.5 py-0.5 rounded-full font-bold">IA</span>
                                                )}
                                            </div>
                                            <CopyButton text={transcriptData.estimated_script} />
                                        </div>
                                        <p className="text-sm text-brand-900 leading-relaxed whitespace-pre-line">{transcriptData.estimated_script}</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Action buttons */}
                        {(hook || script) && (
                            <div className="flex flex-wrap gap-3 pt-2 border-t border-slate-100">
                                <button
                                    onClick={openScriptModal}
                                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-bold hover:bg-brand-700 transition-colors"
                                >
                                    <Film className="w-4 h-4" />
                                    {t('replicate_script')}
                                </button>

                                <button
                                    onClick={generateIdeas}
                                    disabled={loadingIdeas}
                                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-bold hover:bg-slate-50 transition-colors disabled:opacity-50"
                                >
                                    {loadingIdeas
                                        ? <div className="w-4 h-4 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
                                        : <Lightbulb className="w-4 h-4 text-amber-500" />}
                                    {t('generate_ideas')} <span className="opacity-60 font-normal text-xs">(2 {t('credits')})</span>
                                </button>
                            </div>
                        )}

                        {/* Ideas panel */}
                        {ideas && (
                            <div>
                                <button
                                    onClick={() => setShowIdeas(v => !v)}
                                    className="flex items-center gap-2 w-full text-left py-3 border-t border-slate-100"
                                >
                                    <Lightbulb className="w-4 h-4 text-amber-500" />
                                    <span className="text-sm font-black text-slate-900 flex-1">{t('content_ideas')} ({ideas.length})</span>
                                    {showIdeas ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                                </button>

                                {showIdeas && (
                                    <div className="space-y-3 mt-2">
                                        {ideas.map((idea, i) => (
                                            <div key={i} className="rounded-xl border border-slate-200 p-4 space-y-2 hover:border-brand-300 transition-colors">
                                                <div className="flex items-start justify-between gap-2">
                                                    <p className="text-sm font-bold text-slate-900">{idea.title}</p>
                                                    <button
                                                        onClick={() => setScriptModalVideo({
                                                            hookText: idea.hook,
                                                            contentStructure: idea.script_outline?.join(' → '),
                                                            locale,
                                                        })}
                                                        className="text-xs font-bold text-brand-600 hover:text-brand-800 whitespace-nowrap"
                                                    >
                                                        {t('use_idea')}
                                                    </button>
                                                </div>
                                                <p className="text-xs text-brand-700 bg-brand-50 px-2 py-1 rounded-lg italic">"{idea.hook}"</p>
                                                <p className="text-xs text-slate-500">{idea.content_angle}</p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {scriptModalVideo && (
                <ScriptExtractorModal
                    videoData={scriptModalVideo}
                    onClose={() => setScriptModalVideo(null)}
                />
            )}
        </>
    )
}
