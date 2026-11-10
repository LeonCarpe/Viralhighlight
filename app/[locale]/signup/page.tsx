import type { Metadata } from 'next'
import { useTranslations } from 'next-intl'
import { getTranslations } from 'next-intl/server'
import AuthShell from '@/components/auth/AuthShell'
import { SignupForm } from '@/components/auth/SignupForm'

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await props.params
    const t = await getTranslations({ locale, namespace: 'auth' })
    return { title: t('signup_meta_title'), robots: { index: false, follow: false } }
}

export default function SignupPage() {
    const t = useTranslations('auth')

    return (
        <AuthShell
            eyebrow="ViralHighlight"
            title={t('signup_title')}
            subtitle={t('signup_subtitle')}
            image={{ src: '/img/chico_editado.png', width: 424, height: 234 }}
        >
            <SignupForm />
        </AuthShell>
    )
}
