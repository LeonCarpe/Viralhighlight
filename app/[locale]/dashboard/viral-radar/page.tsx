'use client'

import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { notificationsDB, viralRadarAlertsDB } from '@/lib/alerts/viral-radar-db'
import ViralRadarAlertCard from '@/components/dashboard/ViralRadarAlertCard'
import { Plus, Search, Shield, Target, TrendingUp, Users, Bell, Flame, Zap } from 'lucide-react'
import { useState } from 'react'
import { useTranslations } from 'next-intl'

export default function ViralRadarPage() {
    const t = useTranslations('viral_radar')
    const [alerts, setAlerts] = useState(viralRadarAlertsDB)
    const [notifications, setNotifications] = useState(notificationsDB)

    const unreadAlerts = notifications.filter(n => !n.isRead).length
    const activeTrackers = alerts.filter(a => a.isActive).length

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
                                </div>
                                <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white mb-2">
                                    {t('title')} <span className="text-brand-400">{t('alerts_subtitle')}</span>
                                </h1>
                                <p className="text-brand-100/80 text-lg max-w-xl">
                                    {t('description')}
                                </p>
                            </div>

                            <button className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-brand-900 shadow-lg hover:bg-slate-50 transition-all hover:scale-[1.02]">
                                <Plus className="w-4 h-4" />
                                {t('new_tracker')}
                            </button>
                        </div>

                        {/* Stats Strip */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-10">
                            <StatCard
                                icon={<Users className="w-5 h-5" />}
                                label={t('tracked_accounts')}
                                value={activeTrackers.toString()}
                                sub={`${alerts.length} ${t('total')}`}
                                color="from-brand-700/50 to-brand-600/50"
                            />
                            <StatCard
                                icon={<Flame className="w-5 h-5" />}
                                label={t('viral_posts')}
                                value="24"
                                sub={`3 ${t('high_viral')}`}
                                color="from-rose-700/50 to-orange-600/50"
                            />
                            <StatCard
                                icon={<TrendingUp className="w-5 h-5" />}
                                label={t('active_trends')}
                                value="12"
                                sub={t('detected_patterns')}
                                color="from-emerald-700/50 to-teal-600/50"
                            />
                            <StatCard
                                icon={<Zap className="w-5 h-5" />}
                                label={t('new_alerts')}
                                value={unreadAlerts.toString()}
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
                                    <button className="text-sm font-bold text-brand-600 hover:text-brand-700">
                                        {t('mark_all_read')}
                                    </button>
                                </div>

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
                            </div>
                        </div>

                        {/* Sidebar Column */}
                        <div className="space-y-6">
                            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
                                <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                                    <Target className="w-5 h-5 text-brand-500" />
                                    {t('active_trackers')}
                                </h2>

                                <div className="space-y-3">
                                    {alerts.map(alert => (
                                        <div key={alert.id} className="group relative flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-colors">
                                            <div className="flex items-center gap-3">
                                                <div className={`p-2 rounded-lg ${alert.targetType === 'account' ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-600'}`}>
                                                    {alert.targetType === 'account' ? <Users className="w-4 h-4" /> : <Search className="w-4 h-4" />}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-slate-900 line-clamp-1">{alert.targetValue}</p>
                                                    <p className="text-xs font-medium text-slate-500 capitalize flex items-center gap-1">
                                                        <span className={`w-1.5 h-1.5 rounded-full ${alert.isActive ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
                                                        {alert.platform} • {alert.targetType}
                                                    </p>
                                                </div>
                                            </div>

                                            <button className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-md transition-all">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"></path></svg>
                                            </button>
                                        </div>
                                    ))}
                                </div>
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
