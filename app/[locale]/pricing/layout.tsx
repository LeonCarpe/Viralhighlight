import { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { alternateLanguages } from '@/lib/i18n/locales'

const BASE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://viralhighlight.com').replace(/\/$/, '')

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;
    const tx = await getTranslations({ locale, namespace: 'pricing_meta' })

    const t = await getTranslations({ locale, namespace: 'pricing' })

    const title = tx('pricing_viralhighlight')
    const description = tx('viralhighlight_plans_and_pricing_start_for')

    return {
        title,
        description,
        alternates: {
            canonical: `${BASE_URL}/${locale}/pricing`,
            languages: alternateLanguages(BASE_URL, '/pricing'),
        },
    }
}

export default function PricingLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>
}
