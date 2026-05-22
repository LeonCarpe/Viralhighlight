import { Metadata } from 'next'

const BASE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://www.viralhighlight.com').replace(/\/$/, '')

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
    const title = locale === 'es' ? 'Términos de Servicio | ViralHighlight' : 'Terms of Service | ViralHighlight'
    
    return {
        title,
        alternates: {
            canonical: `${BASE_URL}/${locale}/terms`,
            languages: {
                en: `${BASE_URL}/en/terms`,
                es: `${BASE_URL}/es/terms`,
                'x-default': `${BASE_URL}/en/terms`,
            },
        },
    }
}

export default function TermsLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>
}
