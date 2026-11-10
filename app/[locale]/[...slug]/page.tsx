import { notFound } from 'next/navigation'
import { setRequestLocale } from 'next-intl/server'
import { LOCALES } from '@/lib/i18n/locales'

export function generateStaticParams() {
    return LOCALES.map(locale => ({ locale, slug: [] }))
}

export default function CatchAllPage({ params: { locale } }: { params: { locale: string } }) {
    setRequestLocale(locale)
    notFound()
}
