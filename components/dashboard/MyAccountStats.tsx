'use client'

import { useState, useEffect } from 'react'
import { useTranslations } from 'next-intl'
import { Plus, Trash2, Zap, Loader2, ChevronDown, ChevronUp, TrendingUp, Users, X } from 'lucide-react'

type Platform = 'tiktok' | 'instagram' | 'youtube' | 'twitter'

interface OwnAccount {
    id: string
    platform: Platform
    handle: string
    niche: string | null
    follower_count: number
    avg_views: number
    avg_engagement_rate: number
    created_at: string
}

interface AccountAnalysis {
    diagnosis: string
    strengths: string[]
    gaps: string[]
    actions: string[]
    hookRecommendations: string[]
}

const PLATFORMS: { value: Platform; label: string }[] = [
    { value: 'tiktok', label: 'TikTok' },
    { value: 'instagram', label: 'Instagram' },
    { value: 'youtube', label: 'YouTube' },
    { value: 'twitter', label: 'Twitter / X' },
]

function PlatformIcon({ platform }: { platform: string }) {
    if (platform === 'youtube') return (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" /></svg>
    )
    if (platform === 'tiktok') return (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" /></svg>
    )
    if (platform === 'instagram') return (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" /></svg>
    )
    return (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.258 5.628L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z" /></svg>
    )
}

export default function MyAccountStats() {
    const tx = useTranslations('dashboard_ui.my_account_stats')
    const t = useTranslations('viral_radar')
    const [accounts, setAccounts] = useState<OwnAccount[]>([])
    const [loading, setLoading] = useState(true)
    const [showForm, setShowForm] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [formError, setFormError] = useState('')
    const [form, setForm] = useState({
        platform: 'tiktok' as Platform,
        handle: '',
        niche: '',
        followerCount: '',
        avgViews: '',
        avgEngagementRate: '',
    })
    const [analyses, setAnalyses] = useState<Record<string, AccountAnalysis>>({})
    const [analyzingId, setAnalyzingId] = useState<string | null>(null)
    const [openAnalysisId, setOpenAnalysisId] = useState<string | null>(null)
    const [analyzeError, setAnalyzeError] = useState('')

    useEffect(() => {
        fetch('/api/viral-radar/my-accounts')
            .then(r => r.json())
            .then(d => setAccounts(d.accounts ?? []))
            .catch(() => { })
            .finally(() => setLoading(false))
    }, [])

    async function addAccount(e: React.FormEvent) {
        e.preventDefault()
        setFormError('')
        setSubmitting(true)
        try {
            const res = await fetch('/api/viral-radar/my-accounts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    platform: form.platform,
                    handle: form.handle,
                    niche: form.niche,
                    followerCount: Number(form.followerCount) || 0,
                    avgViews: Number(form.avgViews) || 0,
                    avgEngagementRate: Number(form.avgEngagementRate) || 0,
                }),
            })
            if (res.ok) {
                const data = await res.json()
                setAccounts(prev => [data.account, ...prev])
                setShowForm(false)
                setForm({ platform: 'tiktok', handle: '', niche: '', followerCount: '', avgViews: '', avgEngagementRate: '' })
            } else {
                const err = await res.json().catch(() => ({}))
                setFormError(err.error ?? t('error_add_tracker'))
            }
        } catch {
            setFormError(t('error_add_tracker'))
        } finally {
            setSubmitting(false)
        }
    }

    async function removeAccount(id: string) {
        await fetch(`/api/viral-radar/my-accounts?id=${id}`, { method: 'DELETE' })
        setAccounts(prev => prev.filter(a => a.id !== id))
        const copy = { ...analyses }
        delete copy[id]
        setAnalyses(copy)
    }

    async function analyzeAccount(accountId: string) {
        if (openAnalysisId === accountId) { setOpenAnalysisId(null); return }
        if (analyses[accountId]) { setOpenAnalysisId(accountId); return }
        setAnalyzingId(accountId)
        setAnalyzeError('')
        try {
            const res = await fetch('/api/viral-radar/my-accounts/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ accountId }),
            })
            const data = await res.json()
            if (!res.ok) {
                setAnalyzeError(data.error ?? t('error_analyze'))
                return
            }
            setAnalyses(prev => ({ ...prev, [accountId]: data.analysis }))
            setOpenAnalysisId(accountId)
        } catch {
            setAnalyzeError(t('error_analyze'))
        } finally {
            setAnalyzingId(null)
        }
    }

    return (
        <div className="space-y-6">
            {/* Header + Add Button */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">{t('my_accounts_title')}</h2>
                        <p className="text-sm text-slate-500">{t('my_accounts_subtitle')}</p>
                    </div>
                    <button
                        onClick={() => setShowForm(v => !v)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 text-white text-sm font-bold hover:bg-brand-700 transition-colors"
                    >
                        {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                        {showForm ? t('btn_cancel') : t('my_accounts_add_btn')}
                    </button>
                </div>

                {/* Add Account Form */}
                {showForm && (
                    <form onSubmit={addAccount} className="border-t border-slate-100 pt-5 space-y-4">
                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">{t('field_platform')}</label>
                                <select
                                    value={form.platform}
                                    onChange={e => setForm(f => ({ ...f, platform: e.target.value as Platform }))}
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                                >
                                    {PLATFORMS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">{t('field_handle')}</label>
                                <input
                                    type="text"
                                    placeholder="@username"
                                    value={form.handle}
                                    onChange={e => setForm(f => ({ ...f, handle: e.target.value }))}
                                    required
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">{t('field_niche')}</label>
                                <input
                                    type="text"
                                    placeholder={t('field_niche_placeholder')}
                                    value={form.niche}
                                    onChange={e => setForm(f => ({ ...f, niche: e.target.value }))}
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">{t('field_followers')}</label>
                                <input
                                    type="number"
                                    placeholder="10000"
                                    value={form.followerCount}
                                    onChange={e => setForm(f => ({ ...f, followerCount: e.target.value }))}
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">{t('field_avg_views')}</label>
                                <input
                                    type="number"
                                    placeholder="5000"
                                    value={form.avgViews}
                                    onChange={e => setForm(f => ({ ...f, avgViews: e.target.value }))}
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">{t('field_avg_er')} (%)</label>
                                <input
                                    type="number"
                                    step="0.1"
                                    placeholder="3.5"
                                    value={form.avgEngagementRate}
                                    onChange={e => setForm(f => ({ ...f, avgEngagementRate: e.target.value }))}
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                                />
                            </div>
                        </div>
                        {formError && <p className="text-sm text-rose-600 bg-rose-50 rounded-xl px-3 py-2">{formError}</p>}
                        <div className="flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => { setShowForm(false); setFormError('') }}
                                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50"
                            >
                                {t('btn_cancel')}
                            </button>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="px-5 py-2 rounded-xl bg-brand-600 text-white text-sm font-bold hover:bg-brand-700 disabled:opacity-60 flex items-center gap-2"
                            >
                                {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                                {submitting ? t('btn_adding') : t('my_accounts_save_btn')}
                            </button>
                        </div>
                    </form>
                )}
            </div>

            {/* Accounts List */}
            {loading ? (
                <div className="space-y-3">
                    {[1, 2, 3].map(i => <div key={i} className="h-28 bg-white rounded-2xl border border-slate-200 animate-pulse" />)}
                </div>
            ) : accounts.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-200">
                    <Users className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500 font-medium">{t('my_accounts_empty')}</p>
                    <p className="text-sm text-slate-400 mt-1">{t('my_accounts_empty_sub')}</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {analyzeError && (
                        <div className="text-sm text-rose-600 bg-rose-50 rounded-xl px-4 py-3 border border-rose-100">
                            {analyzeError}
                        </div>
                    )}
                    {accounts.map(account => {
                        const er = (Number(account.avg_engagement_rate) * 100).toFixed(1)
                        const analysis = analyses[account.id]
                        const isOpen = openAnalysisId === account.id
                        const isAnalyzing = analyzingId === account.id
                        return (
                            <div key={account.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                                <div className="p-5">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 rounded-xl bg-brand-100 text-brand-600">
                                                <PlatformIcon platform={account.platform} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-slate-900">@{account.handle}</p>
                                                <p className="text-xs text-slate-500 capitalize">{account.platform}{account.niche ? ` · ${account.niche}` : ''}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => analyzeAccount(account.id)}
                                                disabled={isAnalyzing}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 text-xs font-bold hover:bg-amber-100 transition-colors disabled:opacity-50"
                                            >
                                                {isAnalyzing ? (
                                                    <Loader2 className="w-3 h-3 animate-spin" />
                                                ) : (
                                                    <Zap className="w-3 h-3" />
                                                )}
                                                {t('analyze_ai_btn')}
                                                {analysis && (isOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />)}
                                            </button>
                                            <button
                                                onClick={() => removeAccount(account.id)}
                                                className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Metrics */}
                                    <div className="grid grid-cols-3 gap-3 mt-4">
                                        <div className="bg-slate-50 rounded-xl p-3 text-center">
                                            <p className="text-base font-black text-slate-900">
                                                {Number(account.follower_count) >= 1000
                                                    ? `${(Number(account.follower_count) / 1000).toFixed(0)}K`
                                                    : Number(account.follower_count) || '—'}
                                            </p>
                                            <p className="text-[10px] text-slate-500 font-medium mt-0.5">{t('metric_followers')}</p>
                                        </div>
                                        <div className="bg-slate-50 rounded-xl p-3 text-center">
                                            <p className="text-base font-black text-slate-900">
                                                {Number(account.avg_views) >= 1000
                                                    ? `${(Number(account.avg_views) / 1000).toFixed(0)}K`
                                                    : Number(account.avg_views) || '—'}
                                            </p>
                                            <p className="text-[10px] text-slate-500 font-medium mt-0.5">{t('metric_avg_views')}</p>
                                        </div>
                                        <div className="bg-slate-50 rounded-xl p-3 text-center">
                                            <p className="text-base font-black text-slate-900">{er}%</p>
                                            <p className="text-[10px] text-slate-500 font-medium mt-0.5">{tx('eng_rate')}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* AI Analysis Panel */}
                                {isOpen && analysis && (
                                    <div className="border-t border-slate-100 bg-amber-50 p-5">
                                        <div className="flex items-center gap-2 mb-3">
                                            <TrendingUp className="w-4 h-4 text-amber-600" />
                                            <h4 className="text-xs font-black uppercase text-amber-700 tracking-wide">{t('ai_diagnosis')}</h4>
                                        </div>
                                        <p className="text-sm text-amber-900 mb-4 leading-relaxed">{analysis.diagnosis}</p>

                                        <div className="grid sm:grid-cols-2 gap-4 mb-4">
                                            <div>
                                                <p className="text-[10px] font-black uppercase text-emerald-700 mb-2">{t('ai_strengths')}</p>
                                                <ul className="space-y-1">
                                                    {analysis.strengths.map((s, i) => (
                                                        <li key={i} className="text-xs text-emerald-800 flex items-start gap-1.5">
                                                            <span className="text-emerald-500 mt-0.5">✓</span>{s}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black uppercase text-rose-700 mb-2">{t('ai_gaps')}</p>
                                                <ul className="space-y-1">
                                                    {analysis.gaps.map((g, i) => (
                                                        <li key={i} className="text-xs text-rose-800 flex items-start gap-1.5">
                                                            <span className="text-rose-400 mt-0.5">↑</span>{g}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        </div>

                                        <div className="mb-4">
                                            <p className="text-[10px] font-black uppercase text-amber-700 mb-2">{t('ai_actions')}</p>
                                            <ul className="space-y-1.5">
                                                {analysis.actions.map((a, i) => (
                                                    <li key={i} className="text-xs text-amber-900 flex items-start gap-2">
                                                        <span className="flex-shrink-0 w-4 h-4 rounded-full bg-amber-200 text-amber-800 text-[10px] font-black flex items-center justify-center mt-0.5">{i + 1}</span>
                                                        {a}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        {analysis.hookRecommendations?.length > 0 && (
                                            <div>
                                                <p className="text-[10px] font-black uppercase text-amber-700 mb-2">{t('ai_hook_recs')}</p>
                                                <div className="space-y-1.5">
                                                    {analysis.hookRecommendations.map((h, i) => (
                                                        <p key={i} className="text-xs text-amber-900 bg-white/60 rounded-lg px-3 py-1.5 italic">"{h}"</p>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
