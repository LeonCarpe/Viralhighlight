'use client'

import { useLocale, useTranslations } from 'next-intl'
import { formatTimeAgo } from '@/lib/i18n/relative-time'

import { Bell, TrendingUp, Zap, Flame, Check } from 'lucide-react'
import type { ViralAlert } from '@/lib/viral-radar/types'

interface Props {
    alerts: ViralAlert[]
    onMarkRead?: (id: string) => void
    onMarkAllRead?: () => void
}

const alertConfig: Record<ViralAlert['type'], { icon: React.ReactNode; bg: string; border: string; text: string }> = {
    viral_post: {
        icon: <TrendingUp className="w-4 h-4" />,
        bg: 'bg-orange-50',
        border: 'border-orange-200',
        text: 'text-orange-700',
    },
    high_viral: {
        icon: <Flame className="w-4 h-4" />,
        bg: 'bg-rose-50',
        border: 'border-rose-200',
        text: 'text-rose-700',
    },
    emerging_trend: {
        icon: <Zap className="w-4 h-4" />,
        bg: 'bg-brand-50',
        border: 'border-brand-200',
        text: 'text-brand-700',
    },
    early_viral: {
        icon: <TrendingUp className="w-4 h-4" />,
        bg: 'bg-amber-50',
        border: 'border-amber-200',
        text: 'text-amber-700',
    },
}


const unreadCount = (alerts: ViralAlert[]) => alerts.filter(a => !a.isRead).length

export default function AlertFeed({ alerts, onMarkRead, onMarkAllRead }: Props) {
    const tx = useTranslations('viral_radar_ui.alert_feed')
    const locale = useLocale()
    const unread = unreadCount(alerts)

    return (
        <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Bell className="w-4.5 h-4.5 text-brand-500" />
                    {tx('live_alerts')}
                    {unread > 0 && (
                        <span className="inline-flex items-center justify-center w-5 h-5 bg-rose-500 text-white text-[10px] font-black rounded-full">
                            {unread}
                        </span>
                    )}
                </h2>
                {unread > 0 && onMarkAllRead && (
                    <button
                        onClick={onMarkAllRead}
                        className="text-xs font-bold text-brand-600 hover:text-brand-700"
                    >
                        {tx('mark_all_read')}
                    </button>
                )}
            </div>

            {/* Alert List */}
            <div className="divide-y divide-slate-50 max-h-[480px] overflow-y-auto">
                {alerts.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center px-6">
                        <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mb-3">
                            <Bell className="w-6 h-6 text-slate-300" />
                        </div>
                        <p className="text-sm font-semibold text-slate-500">{tx('no_alerts_yet')}</p>
                        <p className="text-xs text-slate-400 mt-1">{tx('add_creators_to_start_tracking_viral')}</p>
                    </div>
                ) : (
                    alerts.map(alert => {
                        const cfg = alertConfig[alert.type]
                        return (
                            <div
                                key={alert.id}
                                className={`flex items-start gap-3 px-5 py-4 transition-colors ${alert.isRead ? 'opacity-60' : 'bg-white'}`}
                            >
                                {/* Icon */}
                                <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${cfg.bg} ${cfg.text} border ${cfg.border}`}>
                                    {cfg.icon}
                                </div>

                                {/* Content */}
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-bold text-slate-900 leading-snug">{alert.title}</p>
                                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{alert.description}</p>
                                    <p className="text-[10px] text-slate-400 mt-1">{formatTimeAgo(alert.createdAt, locale, tx('just_now'), 2 * 60_000)}</p>
                                </div>

                                {/* Mark Read */}
                                {!alert.isRead && onMarkRead && (
                                    <button
                                        onClick={() => onMarkRead(alert.id)}
                                        className="flex-shrink-0 p-1.5 text-slate-300 hover:text-brand-500 transition-colors rounded-lg hover:bg-brand-50"
                                        aria-label={tx('mark_as_read')}
                                    >
                                        <Check className="w-3.5 h-3.5" />
                                    </button>
                                )}
                            </div>
                        )
                    })
                )}
            </div>
        </section>
    )
}
