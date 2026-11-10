import type { Metadata } from 'next'
import { useTranslations } from 'next-intl'
import { getTranslations } from 'next-intl/server'
import AuthShell from '@/components/auth/AuthShell'
import { LoginForm } from '@/components/auth/LoginForm'

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await props.params
    const t = await getTranslations({ locale, namespace: 'auth' })
    return { title: t('login_meta_title'), robots: { index: false, follow: false } }
}

export default function LoginPage() {
    const t = useTranslations('auth')

    return (
        <AuthShell
            eyebrow="ViralHighlight"
            title={t('login_title')}
            subtitle={t('login_subtitle')}
            image={{ src: '/img/chica2.png', width: 429, height: 236 }}
        >
            <LoginForm />
        </AuthShell>
    )
}
