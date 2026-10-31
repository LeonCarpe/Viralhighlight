import { useTranslations } from 'next-intl'

export default function Loading() {
    const t = useTranslations('common')
    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50">
            <div className="flex flex-col items-center gap-4">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" />
                <p className="text-sm text-slate-400 animate-pulse">{t('loading')}</p>
            </div>
        </div>
    )
}
