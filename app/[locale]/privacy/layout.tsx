import { getTranslations } from 'next-intl/server'
import { Metadata } from 'next'
import { alternateLanguages } from '@/lib/i18n/locales'

const BASE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://viralhighlight.com').replace(/\/$/, '')

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;
    const tx = await getTranslations({ locale, namespace: 'legal.privacy_page' })

    const title = tx('privacy_policy_viralhighlight')

    return {
        title,
        alternates: {
            canonical: `${BASE_URL}/${locale}/privacy`,
            languages: alternateLanguages(BASE_URL, '/privacy'),
        },
    }
}

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>
}
