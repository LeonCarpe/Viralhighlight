'use client'

import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import ViralAccountSearch from '@/components/viral-radar/ViralAccountSearch'
import ViralRadarAlertCard, { type ViralNotifItem } from '@/components/dashboard/ViralRadarAlertCard'
import { Plus, Shield, Bell, Flame, Zap, X, Trash2, Target, Activity } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useLocale } from 'next-intl'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import type { TrackedAccount } from '@/lib/viral-radar/types'

type Platform = 'tiktok' | 'instagram' | 'youtube'

const PLATFORMS: { value: Platform; label: string }[] = [
    { value: 'tiktok', label: 'TikTok' },
    { value: 'instagram', label: 'Instagram' },
    { value: 'youtube', label: 'YouTube' },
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
    return <span className="text-xs font-bold">X</span>
}

export default function ViralRadarPage() {
    const locale = useLocale()
    const { data: session } = useSession()
    const isPro = (session?.user as { plan?: string } | null)?.plan === 'pro'

    const [accounts, setAccounts] = useState<TrackedAccount[]>([])
    const [notifications, setNotifications] = useState<ViralNotifItem[]>([])
    const [loadingTracked, setLoadingTracked] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [form, setForm] = useState({ platform: 'tiktok' as Platform, handle: '' })
    const [submitting, setSubmitting] = useState(false)
    const [formError, setFormError] = useState('')
    const [showTracked, setShowTracked] = useState(false)
    const [showAlerts, setShowAlerts] = useState(false)

    useEffect(() => {
        async function load() {
            try {
                const [accRes, postsRes] = await Promise.all([
                    fetch('/api/viral-radar/accounts'),
                    fetch('/api/viral-radar/posts?viralOnly=true&limit=20'),
                ])
                const accData = await accRes.json()
                setAccounts(accData.accounts ?? [])

                if (postsRes.ok) {
                    const postsData = await postsRes.json()
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    const posts: any[] = postsData.posts ?? []
                    const notifs: ViralNotifItem[] = posts.map(vp => ({
                        id: vp.id,
                        title: `${vp.viralStatus === 'high_viral' ? '🔥 High Viral' : '📈 Viral'} — ${vp.account?.handle ?? vp.post?.accountId ?? ''}`,
                        message: (vp.post?.caption ?? '').slice(0, 150),
                        videoUrl: vp.post?.postUrl ?? '#',
                        timestamp: vp.detectedAt ?? new Date().toISOString(),
                        isRead: false,
                        score: vp.viralScore,
                    }))
                    setNotifications(notifs)
                }
            } finally {
                setLoadingTracked(false)
            }
        }
        load()
    }, [])

    const activeTrackers = accounts.filter(a => a.isActive).length
    const unreadAlerts = notifications.filter(n => !n.isRead).length

    async function addTracker(e: React.FormEvent) {
        e.preventDefault()
        setFormError('')
        setSubmitting(true)
        try {
            const res = await fetch('/api/viral-radar/accounts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ platform: form.platform, handle: form.handle }),
            })
            if (res.ok) {
                const data = await res.json()
                setAccounts(prev => [data.account, ...prev])
                setShowModal(false)
                setForm({ platform: 'tiktok', handle: '' })
            } else {
                let errMsg = 'Failed to add tracker'
                try {
                    const err = await res.json()
                    if (typeof err.error === 'string') errMsg = err.error
                } catch { /* not JSON */ }
                setFormError(errMsg)
            }
        } catch {
            setFormError('Network error')
        } finally {
            setSubmitting(false)
        }
    }

    async function removeTracker(id: string) {
        await fetch(`/api/viral-radar/accounts?id=${id}`, { method: 'DELETE' })
        setAccounts(prev => prev.filter(a => a.id !== id))
    }

    return (
        <div className="flex min-h-screen flex-col bg-slate-50">
            <Navbar />
            <main className="flex-grow">
                {/* Free user banner */}
                {session && !isPro && (
                    <div className="bg-amber-50 border-b border-amber-200 px-4 py-3">
                        <div className="mx-auto max-w-7xl flex items-center justify-between gap-4">
                            <p className="text-sm font-medium text-amber-800 flex items-center gap-2">
                                <Zap className="w-4 h-4 text-amber-600 flex-shrink-0" />
                                {locale === 'es'
                                    ? 'Necesitas plan Pro para rastrear cuentas y recibir alertas en tiempo real.'
                                    : 'Upgrade to Pro to track accounts and receive real-time viral alerts.'}
                            </p>
                            <Link
                                href={`/${locale}/pricing`}
                                className="flex-shrink-0 text-xs font-bold bg-amber-600 text-white px-3 py-1.5 rounded-lg hover:bg-amber-700 transition-colors"
                            >
                                {locale === 'es' ? 'Ver planes' : 'See plans'}
                            </Link>
                        </div>
                    </div>
                )}

                {/* Page header */}
                <div className="bg-brand-900 pt-20 pb-10 text-white">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-800/50 text-brand-200 text-xs font-bold uppercase tracking-wider mb-3 border border-brand-700/50">
                            <Shield className="w-3.5 h-3.5" />
                            {locale === 'es' ? 'Análisis Viral' : 'Viral Analysis'}
                        </div>
                        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white mb-1">
                            Viral Radar{' '}
                            <span className="text-brand-400">
                                {locale === 'es' ? '— Analiza cualquier cuenta' : '— Analyze any account'}
                            </span>
                        </h1>
                        <p className="text-brand-100/80 text-base max-w-xl">
                            {locale === 'es'
                                ? 'Busca cualquier cuenta, descubre sus posts virales y extrae el script de cualquier vídeo para replicarlo.'
                                : 'Search any account, discover their viral posts, and extract the script from any video to replicate it.'}
                        </p>
                    </div>
                </div>

                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">

                    {/* ── Core feature: Account search ── */}
                    <ViralAccountSearch />

                    {/* ── Tracked Accounts (Pro / collapsible) ── */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <button
                            onClick={() => setShowTracked(v => !v)}
                            className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-slate-50 transition-colors"
                        >
                            <div className="flex items-center gap-2">
                                <Target className="w-5 h-5 text-brand-500" />
                                <span className="font-bold text-slate-900">
                                    {locale === 'es' ? 'Cuentas rastreadas' : 'Tracked accounts'}
                                </span>
                                {activeTrackers > 0 && (
                                    <span className="text-xs font-black bg-brand-100 text-brand-700 px-2 py-0.5 rounded-full">
                                        {activeTrackers} {locale === 'es' ? 'activas' : 'active'}
                                    </span>
                                )}
                            </div>
                            <span className="text-slate-400 text-sm">{showTracked ? '▲' : '▼'}</span>
                        </button>

                        {showTracked && (
                            <div className="px-6 pb-6 border-t border-slate-100">
                                <div className="flex items-center justify-between py-4">
                                    <p className="text-sm text-slate-500">
                                        {accounts.length} {locale === 'es' ? 'total' : 'total'} ·{' '}
                                        {activeTrackers} {locale === 'es' ? 'activas' : 'active'}
                                    </p>
                                    {isPro && (
                                        <button
                                            onClick={() => setShowModal(true)}
                                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 text-white text-sm font-bold hover:bg-brand-700 transition-colors"
                                        >
                                            <Plus className="w-4 h-4" />
                                            {locale === 'es' ? 'Añadir' : 'Add tracker'}
                                        </button>
                                    )}
                                </div>

                                {loadingTracked ? (
                                    <div className="space-y-2">
                                        {[1, 2].map(i => <div key={i} className="h-12 rounded-xl bg-slate-100 animate-pulse" />)}
                                    </div>
                                ) : accounts.length === 0 ? (
                                    <div className="text-center py-8">
                                        <Target className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                                        <p className="text-sm font-bold text-slate-700">
                                            {locale === 'es' ? 'Sin rastreadores aún' : 'No trackers yet'}
                                        </p>
                                        <p className="text-xs text-slate-500 mt-1">
                                            {isPro
                                                ? (locale === 'es' ? 'Añade cuentas para rastrear sus virales.' : 'Add accounts to track their viral posts.')
                                                : (locale === 'es' ? 'Requiere plan Pro.' : 'Requires Pro plan.')}
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        {accounts.map(account => (
                                            <div key={account.id} className="group flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-colors">
                                                <a
                                                    href={account.profileUrl ?? '#'}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center gap-3 min-w-0 flex-1"
                                                >
                                                    <div className="p-2 rounded-lg bg-brand-100 text-brand-600 flex-shrink-0">
                                                        <PlatformIcon platform={account.platform} />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="text-sm font-bold text-slate-900 truncate">{account.handle}</p>
                                                        <p className="text-xs text-slate-500 capitalize flex items-center gap-1">
                                                            <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${account.isActive ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                                                            {account.platform}
                                                        </p>
                                                    </div>
                                                </a>
                                                <button
                                                    onClick={() => removeTracker(account.id)}
                                                    className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-md transition-all flex-shrink-0"
                                                    title={locale === 'es' ? 'Eliminar rastreador' : 'Remove tracker'}
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {!isPro && (
                                    <div className="mt-4 bg-gradient-to-br from-brand-600 to-indigo-700 rounded-2xl p-5 text-white">
                                        <Flame className="w-5 h-5 text-brand-200 mb-2" />
                                        <p className="font-bold text-sm mb-1">
                                            {locale === 'es' ? 'Alertas virales en tiempo real' : 'Real-time viral alerts'}
                                        </p>
                                        <p className="text-brand-100 text-xs mb-3 leading-relaxed">
                                            {locale === 'es'
                                                ? 'Rastrea cuentas y recibe alertas por email cuando suban contenido viral.'
                                                : 'Track accounts and get email alerts the moment they post viral content.'}
                                        </p>
                                        <Link
                                            href={`/${locale}/pricing`}
                                            className="block w-full py-2.5 px-4 bg-white text-brand-700 font-bold text-sm rounded-xl hover:bg-brand-50 transition-colors text-center"
                                        >
                                            {locale === 'es' ? 'Actualizar a Pro' : 'Upgrade to Pro'}
                                        </Link>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* ── Alert Feed ── */}
                    {notifications.length > 0 && (
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                            <button
                                onClick={() => setShowAlerts(v => !v)}
                                className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-slate-50 transition-colors"
                            >
                                <div className="flex items-center gap-2">
                                    <Activity className="w-5 h-5 text-rose-500" />
                                    <span className="font-bold text-slate-900">
                                        {locale === 'es' ? 'Alertas recientes' : 'Recent alerts'}
                                    </span>
                                    {unreadAlerts > 0 && (
                                        <span className="text-xs font-black bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full">
                                            {unreadAlerts} new
                                        </span>
                                    )}
                                </div>
                                <div className="flex items-center gap-3">
                                    {unreadAlerts > 0 && (
                                        <button
                                            onClick={e => { e.stopPropagation(); setNotifications(p => p.map(n => ({ ...n, isRead: true }))) }}
                                            className="text-xs font-bold text-brand-600 hover:text-brand-800"
                                        >
                                            {locale === 'es' ? 'Marcar leídas' : 'Mark all read'}
                                        </button>
                                    )}
                                    <span className="text-slate-400 text-sm">{showAlerts ? '▲' : '▼'}</span>
                                </div>
                            </button>

                            {showAlerts && (
                                <div className="px-6 pb-6 border-t border-slate-100 pt-4 space-y-4">
                                    {notifications.map(notif => (
                                        <ViralRadarAlertCard
                                            key={notif.id}
                                            notification={notif}
                                            onDelete={id => setNotifications(p => p.filter(n => n.id !== id))}
                                            onExtractScript={() => {}}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </main>
            <Footer />

            {/* Add Tracker Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-extrabold text-slate-900">
                                {locale === 'es' ? 'Añadir rastreador' : 'Add tracker'}
                            </h2>
                            <button
                                onClick={() => { setShowModal(false); setFormError('') }}
                                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={addTracker} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">
                                    {locale === 'es' ? 'Plataforma' : 'Platform'}
                                </label>
                                <select
                                    value={form.platform}
                                    onChange={e => setForm(f => ({ ...f, platform: e.target.value as Platform }))}
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                                >
                                    {PLATFORMS.map(p => (
                                        <option key={p.value} value={p.value}>{p.label}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">
                                    {locale === 'es' ? 'Usuario' : 'Handle'}
                                </label>
                                <input
                                    type="text"
                                    placeholder="@username"
                                    value={form.handle}
                                    onChange={e => setForm(f => ({ ...f, handle: e.target.value }))}
                                    required
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                                />
                            </div>

                            {formError && (
                                <p className="text-sm text-rose-600 bg-rose-50 rounded-xl px-3 py-2">{formError}</p>
                            )}

                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => { setShowModal(false); setFormError('') }}
                                    className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                                >
                                    {locale === 'es' ? 'Cancelar' : 'Cancel'}
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="flex-1 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-bold hover:bg-brand-700 transition-colors disabled:opacity-60"
                                >
                                    {submitting
                                        ? (locale === 'es' ? 'Añadiendo…' : 'Adding…')
                                        : (locale === 'es' ? 'Añadir' : 'Add')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
