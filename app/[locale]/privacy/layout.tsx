import { Metadata } from 'next'

const BASE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://www.viralhighlight.com').replace(/\/$/, '')

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    const title = locale === 'es' ? 'Política de Privacidad | ViralHighlight' : 'Privacy Policy | ViralHighlight'

    return {
        title,
        alternates: {
            canonical: `${BASE_URL}/${locale}/privacy`,
            languages: {
                en: `${BASE_URL}/en/privacy`,
                es: `${BASE_URL}/es/privacy`,
                'x-default': `${BASE_URL}/en/privacy`,
            },
        },
    }
}

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>
}
