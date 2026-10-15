import { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

const BASE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://www.viralhighlight.com').replace(/\/$/, '')

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    const t = await getTranslations({ locale, namespace: 'pricing' })

    const title = locale === 'es' ? 'Precios | ViralHighlight' : 'Pricing | ViralHighlight'
    const description = locale === 'es' 
        ? 'Planes y precios para ViralHighlight. Empieza gratis hoy.' 
        : 'ViralHighlight plans and pricing. Start for free today.'

    return {
        title,
        description,
        alternates: {
            canonical: `${BASE_URL}/${locale}/pricing`,
            languages: {
                en: `${BASE_URL}/en/pricing`,
                es: `${BASE_URL}/es/pricing`,
                'x-default': `${BASE_URL}/en/pricing`,
            },
        },
    }
}

export default function PricingLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>
}
