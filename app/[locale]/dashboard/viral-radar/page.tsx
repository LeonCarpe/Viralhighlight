'use client'

import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import ViralRadarAlertCard, { type ViralNotifItem } from '@/components/dashboard/ViralRadarAlertCard'
import { Plus, Search, Shield, Target, TrendingUp, Users, Bell, Flame, Zap, X, Trash2, Lock } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useTranslations, useLocale } from 'next-intl'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import type { TrackedAccount } from '@/lib/viral-radar/types'

type Platform = 'tiktok' | 'instagram' | 'youtube' | 'twitter'

const PLATFORMS: { value: Platform; label: string }[] = [
    { value: 'tiktok', label: 'TikTok' },
    { value: 'instagram', label: 'Instagram' },
    { value: 'youtube', label: 'YouTube' },
    { value: 'twitter', label: 'Twitter / X' },
]

export default function ViralRadarPage() {
    const t = useTranslations('viral_radar')
    const locale = useLocale()
    const { data: session } = useSession()
    const isPro = (session?.user as { plan?: string } | null)?.plan === 'pro'
    const [accounts, setAccounts] = useState<TrackedAccount[]>([])
    const [notifications, setNotifications] = useState<ViralNotifItem[]>([])
    const [loading, setLoading] = useState(true)
    const [isDemo, setIsDemo] = useState(false)
    const [showModal, setShowModal] = useState(false)
    const [form, setForm] = useState({ platform: 'tiktok' as Platform, handle: '', displayName: '', profileUrl: '' })
    const [submitting, setSubmitting] = useState(false)
    const [formError, setFormError] = useState('')

    useEffect(() => {
        async function load() {
            try {
                const [accRes, postsRes] = await Promise.all([
                    fetch('/api/viral-radar/accounts'),
                    fetch('/api/viral-radar/posts?viralOnly=true&limit=20'),
                ])
                const accData = await accRes.json()
                setAccounts(accData.accounts ?? [])
                setIsDemo(accData.demo ?? false)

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
                setLoading(false)
            }
        }
        load()
    }, [])

    const activeTrackers = accounts.filter(a => a.isActive).length
    const unreadAlerts = notifications.filter(n => !n.isRead).length
    const highViralCount = notifications.filter(n => n.title.includes('High Viral')).length

    async function addTracker(e: React.FormEvent) {
        e.preventDefault()
        setFormError('')
        setSubmitting(true)
        try {
            const res = await fetch('/api/viral-radar/accounts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...form, followerCount: 0 }),
            })
            if (res.ok) {
                const data = await res.json()
                setAccounts(prev => [data.account, ...prev])
                setShowModal(false)
                setForm({ platform: 'tiktok', handle: '', displayName: '', profileUrl: '' })
            } else {
                const err = await res.json()
                setFormError(typeof err.error === 'string' ? err.error : 'Error adding tracker')
            }
        } finally {
            setSubmitting(false)
        }
    }

    async function removeTracker(id: string) {
        await fetch(`/api/viral-radar/accounts?id=${id}`, { method: 'DELETE' })
        setAccounts(prev => prev.filter(a => a.id !== id))
    }

    function markAllRead() {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })))
    }

    if (session && !isPro) {
        return (
            <div className="flex min-h-screen flex-col bg-slate-50">
                <Navbar />
                <div className="flex flex-col items-center justify-center flex-grow px-4 text-center">
                    <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-10 max-w-md w-full">
                        <div className="w-16 h-16 bg-brand-100 rounded-2xl flex items-center justify-center mx-auto mb-5">
                            <Lock className="w-8 h-8 text-brand-600" />
                        </div>
                        <h1 className="text-2xl font-extrabold text-slate-900 mb-2">
                            {locale === 'es' ? 'Viral Radar — Solo Pro' : 'Viral Radar — Pro Only'}
                        </h1>
                        <p className="text-slate-500 text-sm mb-6 leading-relaxed">
                            {locale === 'es'
                                ? 'Monitorea cuentas de la competencia y detecta contenido viral en tiempo real. Disponible solo para usuarios Pro.'
                                : 'Monitor competitor accounts and detect viral content in real time. Available only for Pro subscribers.'}
                        </p>
                        <Link
                            href={`/${locale}/pricing`}
                            className="inline-flex items-center gap-2 px-6 py-3 bg-brand-600 text-white font-bold rounded-xl hover:bg-brand-700 transition-colors shadow-md w-full justify-center"
                        >
                            <Zap className="w-4 h-4" />
                            {locale === 'es' ? 'Ver planes Pro' : 'See Pro plans'}
                        </Link>
                    </div>
                </div>
                <Footer />
            </div>
        )
    }

    return (
        <div className="flex min-h-screen flex-col bg-slate-50">
            <Navbar />
            <main className="flex-grow">
                {/* Header Banner */}
                <div className="bg-brand-900 pt-20 pb-24 text-white">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div>
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-800/50 text-brand-200 text-xs font-bold uppercase tracking-wider mb-4 border border-brand-700/50">
                                    <Shield className="w-3.5 h-3.5" />
                                    {t('autonomous_tracking')}
                                    {isDemo && <span className="ml-1 text-amber-300">(demo)</span>}
                                </div>
                                <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white mb-2">
                                    {t('title')} <span className="text-brand-400">{t('alerts_subtitle')}</span>
                                </h1>
                                <p className="text-brand-100/80 text-lg max-w-xl">
                                    {t('description')}
                                </p>
                            </div>

                            <button
                                onClick={() => setShowModal(true)}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-brand-900 shadow-lg hover:bg-slate-50 transition-all hover:scale-[1.02]"
                            >
                                <Plus className="w-4 h-4" />
                                {t('new_tracker')}
                            </button>
                        </div>

                        {/* Stats Strip */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-10">
                            <StatCard
                                icon={<Users className="w-5 h-5" />}
                                label={t('tracked_accounts')}
                                value={loading ? '…' : activeTrackers.toString()}
                                sub={`${accounts.length} ${t('total')}`}
                                color="from-brand-700/50 to-brand-600/50"
                            />
                            <StatCard
                                icon={<Flame className="w-5 h-5" />}
                                label={t('viral_posts')}
                                value={loading ? '…' : notifications.length.toString()}
                                sub={`${highViralCount} ${t('high_viral')}`}
                                color="from-rose-700/50 to-orange-600/50"
                            />
                            <StatCard
                                icon={<TrendingUp className="w-5 h-5" />}
                                label={t('active_trends')}
                                value="—"
                                sub={t('detected_patterns')}
                                color="from-emerald-700/50 to-teal-600/50"
                            />
                            <StatCard
                                icon={<Zap className="w-5 h-5" />}
                                label={t('new_alerts')}
                                value={loading ? '…' : unreadAlerts.toString()}
                                sub={t('unread')}
                                color="from-amber-700/50 to-yellow-600/50"
                            />
                        </div>
                    </div>
                </div>

                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-12 mb-20">
                    <div className="grid lg:grid-cols-3 gap-8">

                        {/* Feed Column */}
                        <div className="lg:col-span-2 space-y-6">
                            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-200">
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                                        <Bell className="w-5 h-5 text-brand-500" />
                                        {t('recent_activity')}
                                    </h2>
                                    {notifications.length > 0 && (
                                        <button
                                            onClick={markAllRead}
                                            className="text-sm font-bold text-brand-600 hover:text-brand-700"
                                        >
                                            {t('mark_all_read')}
                                        </button>
                                    )}
                                </div>

                                {loading ? (
                                    <div className="space-y-3">
                                        {[1, 2, 3].map(i => (
                                            <div key={i} className="h-24 rounded-2xl bg-slate-100 animate-pulse" />
                                        ))}
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {notifications.map(notif => (
                                            <ViralRadarAlertCard key={notif.id} notification={notif} />
                                        ))}

                                        {notifications.length === 0 && (
                                            <div className="text-center py-12">
                                                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-slate-100 text-slate-400 mb-3">
                                                    <Bell className="w-5 h-5" />
                                                </div>
                                                <h3 className="text-sm font-bold text-slate-900">{t('all_caught_up')}</h3>
                                                <p className="text-sm text-slate-500 mt-1">{t('no_alerts')}</p>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Sidebar Column */}
                        <div className="space-y-6">
                            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
                                <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                                    <Target className="w-5 h-5 text-brand-500" />
                                    {t('active_trackers')}
                                </h2>

                                {loading ? (
                                    <div className="space-y-3">
                                        {[1, 2, 3].map(i => (
                                            <div key={i} className="h-14 rounded-xl bg-slate-100 animate-pulse" />
                                        ))}
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {accounts.map(account => (
                                            <div key={account.id} className="group relative flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-colors">
                                                <div className="flex items-center gap-3">
                                                    <div className="p-2 rounded-lg bg-brand-100 text-brand-600">
                                                        {account.platform === 'youtube' ? (
                                                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" /></svg>
                                                        ) : (
                                                            <Search className="w-4 h-4" />
                                                        )}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-slate-900 line-clamp-1">{account.handle}</p>
                                                        <p className="text-xs font-medium text-slate-500 capitalize flex items-center gap-1">
                                                            <span className={`w-1.5 h-1.5 rounded-full ${account.isActive ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
                                                            {account.platform}
                                                        </p>
                                                    </div>
                                                </div>

                                                <button
                                                    onClick={() => removeTracker(account.id)}
                                                    className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-md transition-all"
                                                    title="Remove tracker"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}

                                        {accounts.length === 0 && (
                                            <p className="text-sm text-slate-500 text-center py-6">
                                                No trackers yet. Add one to get started.
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="bg-gradient-to-br from-brand-600 to-indigo-700 rounded-3xl p-6 text-white shadow-md relative overflow-hidden">
                                <div className="absolute top-0 right-0 -mt-6 -mr-6 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                                <div className="relative z-10">
                                    <TrendingUp className="w-6 h-6 text-brand-200 mb-4" />
                                    <h3 className="text-lg font-bold mb-2">{t('sms_alerts_title')}</h3>
                                    <p className="text-brand-100 text-sm mb-4 leading-relaxed">
                                        {t('sms_alerts_desc')}
                                    </p>
                                    <button className="w-full py-2.5 px-4 bg-white text-brand-700 font-bold text-sm rounded-xl hover:bg-brand-50 transition-colors shadow-sm">
                                        {t('upgrade_now')}
                                    </button>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </main>
            <Footer />

            {/* Add Tracker Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-extrabold text-slate-900">Add Tracker</h2>
                            <button
                                onClick={() => { setShowModal(false); setFormError('') }}
                                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={addTracker} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Platform</label>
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
                                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Handle</label>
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
                                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Display Name</label>
                                <input
                                    type="text"
                                    placeholder="Creator name"
                                    value={form.displayName}
                                    onChange={e => setForm(f => ({ ...f, displayName: e.target.value }))}
                                    required
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Profile URL</label>
                                <input
                                    type="url"
                                    placeholder="https://tiktok.com/@username"
                                    value={form.profileUrl}
                                    onChange={e => setForm(f => ({ ...f, profileUrl: e.target.value }))}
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
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="flex-1 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-bold hover:bg-brand-700 transition-colors disabled:opacity-60"
                                >
                                    {submitting ? 'Adding…' : 'Add Tracker'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

function StatCard({
    icon,
    label,
    value,
    sub,
    color,
}: {
    icon: React.ReactNode
    label: string
    value: string
    sub: string
    color: string
}) {
    return (
        <div className={`bg-gradient-to-br ${color} backdrop-blur rounded-2xl p-4 border border-white/10`}>
            <div className="flex items-center gap-2 text-white/70 mb-2">
                {icon}
                <span className="text-xs font-semibold uppercase tracking-wide">{label}</span>
            </div>
            <p className="text-3xl font-black text-white">{value}</p>
            <p className="text-white/60 text-xs mt-1">{sub}</p>
        </div>
    )
}
