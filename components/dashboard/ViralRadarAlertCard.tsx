import { useTranslations } from 'next-intl'
import { ViralRadarNotification } from '@/lib/alerts/viral-radar-db'
import { Bell, PlayCircle, ExternalLink, Activity } from 'lucide-react'

export default function ViralRadarAlertCard({ notification }: { notification: ViralRadarNotification }) {
    const t = useTranslations('viral_radar')

    return (
        <div className={`p-5 rounded-2xl border transition-all ${!notification.isRead
            ? 'bg-blue-50/50 border-blue-100 shadow-sm'
            : 'bg-white border-slate-200'
            }`}>
            <div className="flex items-start gap-4">
                <div className={`mt-1 p-2 rounded-xl ${!notification.isRead ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500'}`}>
                    <Activity className="w-5 h-5" />
                </div>

                <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                        <h4 className={`text-sm font-bold ${!notification.isRead ? 'text-slate-900' : 'text-slate-700'}`}>
                            {notification.title}
                        </h4>
                        <span className="text-xs font-medium text-slate-400">
                            {new Date(notification.timestamp).toLocaleDateString()}
                        </span>
                    </div>

                    <p className={`text-sm ${!notification.isRead ? 'text-slate-700' : 'text-slate-500'} mb-4 leading-relaxed`}>
                        {notification.message}
                    </p>

                    <div className="flex items-center gap-3">
                        <a
                            href={notification.videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 hover:text-brand-700 bg-brand-50 hover:bg-brand-100 px-3 py-1.5 rounded-lg transition-colors"
                        >
                            <PlayCircle className="w-3.5 h-3.5" />
                            {t('analyze_video')}
                            <ExternalLink className="w-3 h-3 ml-0.5 opacity-70" />
                        </a>
                    </div>
                </div>

                {!notification.isRead && (
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-500 flex-shrink-0 mt-2 shadow-[0_0_0_4px_rgba(59,130,246,0.1)]"></span>
                )}
            </div>
        </div>
    )
}
