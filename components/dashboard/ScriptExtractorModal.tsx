'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { X, Copy, Check, Loader2, ChevronRight, ChevronLeft, Zap } from 'lucide-react'
import type { ScrapedVideo } from '@/lib/data/viral-library-db'

interface GeneratedScript {
    hook: string
    setup: string
    development: string
    conclusion: string
    cta: string
    adaptationTips: string[]
}

export interface VideoData {
    hookText: string
    fullContent?: string     // full caption / transcript — the actual script of the video
    contentStructure?: string
    whyItWorked?: string
    callToAction?: string
    retentionDrivers?: string[]
    locale?: string
}

interface Props {
    video?: ScrapedVideo | null
    videoData?: VideoData
    onClose: () => void
}

type Step = 1 | 2 | 3

function CopyButton({ text }: { text: string }) {
    const [copied, setCopied] = useState(false)
    async function copy() {
        await navigator.clipboard.writeText(text)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }
    return (
        <button onClick={copy} className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 transition-colors">
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
        </button>
    )
}

function ScriptSection({ label, content, accent }: { label: string; content: string; accent?: string }) {
    return (
        <div className={`rounded-xl border p-4 ${accent ?? 'border-slate-200 bg-slate-50'}`}>
            <div className="flex items-center justify-between mb-1.5">
                <p className="text-[10px] font-black uppercase tracking-wide text-slate-500">{label}</p>
                <CopyButton text={content} />
            </div>
            <p className="text-sm text-slate-800 leading-relaxed">{content}</p>
        </div>
    )
}

export default function ScriptExtractorModal({ video, videoData, onClose }: Props) {
    const t = useTranslations('viral_radar')
    const [step, setStep] = useState<Step>(1)
    const [userNiche, setUserNiche] = useState('')
    const [userContext, setUserContext] = useState('')
    const [generating, setGenerating] = useState(false)
    const [script, setScript] = useState<GeneratedScript | null>(null)
    const [error, setError] = useState('')

    const effective: VideoData = videoData ?? (video ? {
        hookText: video.hookText,
        contentStructure: video.contentStructure,
        whyItWorked: video.whyItWorked,
        callToAction: video.callToAction,
        retentionDrivers: video.retentionDrivers,
    } : { hookText: '' })

    if (!videoData && !video) return null

    async function generateScript() {
        if (!userNiche.trim()) return
        setGenerating(true)
        setError('')
        try {
            const res = await fetch('/api/viral-radar/generate-script', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    hookText: effective.hookText,
                    fullContent: effective.fullContent ?? '',
                    contentStructure: effective.contentStructure ?? '',
                    whyItWorked: effective.whyItWorked ?? '',
                    callToAction: effective.callToAction ?? '',
                    retentionDrivers: (effective.retentionDrivers ?? []).join(', '),
                    userNiche,
                    userContext,
                    locale: effective.locale ?? 'en',
                }),
            })
            const data = await res.json()
            if (!res.ok) {
                if (res.status === 402) {
                    setError(t('insufficient_credits'))
                } else {
                    setError(data.error ?? t('script_error'))
                }
                return
            }
            setScript(data.script)
            setStep(3)
        } catch {
            setError(t('script_error'))
        } finally {
            setGenerating(false)
        }
    }

    async function copyAll() {
        if (!script) return
        const full = [
            `[HOOK] ${script.hook}`,
            `[SETUP] ${script.setup}`,
            `[DEVELOPMENT] ${script.development}`,
            `[CONCLUSION] ${script.conclusion}`,
            `[CTA] ${script.cta}`,
        ].join('\n\n')
        await navigator.clipboard.writeText(full)
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-slate-100">
                    <div>
                        <h2 className="text-lg font-extrabold text-slate-900">{t('script_modal_title')}</h2>
                        <div className="flex items-center gap-2 mt-1">
                            {([1, 2, 3] as Step[]).map(s => (
                                <div key={s} className={`h-1.5 rounded-full transition-all ${s === step ? 'w-8 bg-brand-600' : s < step ? 'w-4 bg-brand-300' : 'w-4 bg-slate-200'}`} />
                            ))}
                            <span className="text-xs text-slate-400 ml-1">{t('script_step', { step, total: 3 })}</span>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6 space-y-5">
                    {/* STEP 1 — Original Video Analysis */}
                    {step === 1 && (
                        <>
                            <div>
                                <h3 className="text-sm font-black text-slate-900 mb-1">{t('script_step1_title')}</h3>
                                <p className="text-xs text-slate-500">{t('script_step1_subtitle')}</p>
                            </div>

                            <div className="space-y-3">
                                {/* Full content / transcript — primary reference */}
                                {effective.fullContent ? (
                                    <div className="rounded-xl border border-brand-200 bg-brand-50 p-4">
                                        <p className="text-[10px] font-black uppercase text-brand-600 mb-1">
                                            {t('script_hook_label')} — {t('browse_full_script')}
                                        </p>
                                        <p className="text-sm text-brand-900 leading-relaxed whitespace-pre-line line-clamp-6">
                                            {effective.fullContent}
                                        </p>
                                    </div>
                                ) : (
                                    <div className="rounded-xl border border-brand-200 bg-brand-50 p-4">
                                        <p className="text-[10px] font-black uppercase text-brand-600 mb-1">{t('script_hook_label')}</p>
                                        <p className="text-sm font-semibold text-brand-900">"{effective.hookText}"</p>
                                    </div>
                                )}

                                {effective.contentStructure && (
                                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                                        <p className="text-[10px] font-black uppercase text-slate-500 mb-1">{t('script_structure_label')}</p>
                                        <p className="text-sm text-slate-700">{effective.contentStructure}</p>
                                    </div>
                                )}

                                {effective.whyItWorked && (
                                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                                        <p className="text-[10px] font-black uppercase text-emerald-600 mb-1">{t('script_why_worked_label')}</p>
                                        <p className="text-sm text-emerald-800">{effective.whyItWorked}</p>
                                    </div>
                                )}

                                {(effective.retentionDrivers ?? []).length > 0 && (
                                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                                        <p className="text-[10px] font-black uppercase text-slate-500 mb-2">{t('script_retention_label')}</p>
                                        <div className="flex flex-wrap gap-1.5">
                                            {(effective.retentionDrivers ?? []).map((d, i) => (
                                                <span key={i} className="text-xs bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full">{d}</span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {effective.callToAction && (
                                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                                        <p className="text-[10px] font-black uppercase text-slate-500 mb-1">{t('script_cta_label')}</p>
                                        <p className="text-sm text-slate-700">{effective.callToAction}</p>
                                    </div>
                                )}
                            </div>

                            <button
                                onClick={() => setStep(2)}
                                className="w-full py-3 rounded-xl bg-brand-600 text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-brand-700 transition-colors"
                            >
                                {t('script_next_btn')} <ChevronRight className="w-4 h-4" />
                            </button>
                        </>
                    )}

                    {/* STEP 2 — Your Niche */}
                    {step === 2 && (
                        <>
                            <div>
                                <h3 className="text-sm font-black text-slate-900 mb-1">{t('script_step2_title')}</h3>
                                <p className="text-xs text-slate-500">{t('script_step2_subtitle')}</p>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">
                                        {t('script_niche_label')} *
                                    </label>
                                    <input
                                        type="text"
                                        value={userNiche}
                                        onChange={e => setUserNiche(e.target.value)}
                                        placeholder={t('script_niche_placeholder')}
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">
                                        {t('script_context_label')}
                                    </label>
                                    <textarea
                                        value={userContext}
                                        onChange={e => setUserContext(e.target.value)}
                                        placeholder={t('script_context_placeholder')}
                                        rows={3}
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
                                    />
                                </div>
                            </div>

                            {error && <p className="text-sm text-rose-600 bg-rose-50 rounded-xl px-3 py-2">{error}</p>}

                            <div className="flex gap-3">
                                <button
                                    onClick={() => setStep(1)}
                                    className="flex-1 py-3 rounded-xl border border-slate-200 text-sm font-bold text-slate-600 flex items-center justify-center gap-2 hover:bg-slate-50"
                                >
                                    <ChevronLeft className="w-4 h-4" /> {t('script_back_btn')}
                                </button>
                                <button
                                    onClick={generateScript}
                                    disabled={generating || !userNiche.trim()}
                                    className="flex-[2] py-3 rounded-xl bg-brand-600 text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-brand-700 disabled:opacity-50 transition-colors"
                                >
                                    {generating ? (
                                        <><Loader2 className="w-4 h-4 animate-spin" />{t('script_generating')}</>
                                    ) : (
                                        <><Zap className="w-4 h-4" />{t('script_generate_btn')}</>
                                    )}
                                </button>
                            </div>
                        </>
                    )}

                    {/* STEP 3 — Generated Script */}
                    {step === 3 && script && (
                        <>
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-sm font-black text-slate-900 mb-1">{t('script_step3_title')}</h3>
                                    <p className="text-xs text-slate-500">{t('script_step3_subtitle', { niche: userNiche })}</p>
                                </div>
                                <button
                                    onClick={copyAll}
                                    className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 hover:text-brand-700 bg-brand-50 hover:bg-brand-100 px-3 py-1.5 rounded-lg transition-colors"
                                >
                                    <Copy className="w-3.5 h-3.5" />
                                    {t('script_copy_all')}
                                </button>
                            </div>

                            <div className="space-y-3">
                                <ScriptSection
                                    label={`${t('script_section_hook')} · 0-3s`}
                                    content={script.hook}
                                    accent="border-brand-200 bg-brand-50"
                                />
                                <ScriptSection
                                    label={`${t('script_section_setup')} · 3-15s`}
                                    content={script.setup}
                                />
                                <ScriptSection
                                    label={`${t('script_section_dev')} · 15-45s`}
                                    content={script.development}
                                />
                                <ScriptSection
                                    label={`${t('script_section_conclusion')} · 45-55s`}
                                    content={script.conclusion}
                                />
                                <ScriptSection
                                    label={t('script_section_cta')}
                                    content={script.cta}
                                    accent="border-emerald-200 bg-emerald-50"
                                />
                            </div>

                            {script.adaptationTips?.length > 0 && (
                                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                                    <p className="text-[10px] font-black uppercase text-amber-700 mb-2">{t('script_tips_label')}</p>
                                    <ul className="space-y-1">
                                        {script.adaptationTips.map((tip, i) => (
                                            <li key={i} className="text-xs text-amber-900 flex items-start gap-2">
                                                <span className="text-amber-500 mt-0.5">•</span>{tip}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            <div className="flex gap-3">
                                <button
                                    onClick={() => { setStep(2); setScript(null) }}
                                    className="flex-1 py-3 rounded-xl border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50 flex items-center justify-center gap-2"
                                >
                                    <ChevronLeft className="w-4 h-4" /> {t('script_regenerate')}
                                </button>
                                <button
                                    onClick={onClose}
                                    className="flex-1 py-3 rounded-xl bg-brand-600 text-white text-sm font-bold hover:bg-brand-700 transition-colors"
                                >
                                    {t('script_done')}
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}
