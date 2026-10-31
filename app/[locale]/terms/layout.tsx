import { getTranslations } from 'next-intl/server'
import { Metadata } from 'next'
import { alternateLanguages } from '@/lib/i18n/locales'

const BASE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://viralhighlight.com').replace(/\/$/, '')

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;
    const tx = await getTranslations({ locale, namespace: 'legal.terms_page' })

    const title = tx('terms_of_service_viralhighlight')

    return {
        title,
        alternates: {
            canonical: `${BASE_URL}/${locale}/terms`,
            languages: alternateLanguages(BASE_URL, '/terms'),
        },
    }
}

export default function TermsLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>
}
