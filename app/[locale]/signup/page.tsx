import type { Metadata } from 'next'
import { useTranslations } from 'next-intl'
import { getTranslations } from 'next-intl/server'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { SignupForm } from '@/components/auth/SignupForm'

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await props.params
    const t = await getTranslations({ locale, namespace: 'auth' })
    return { title: t('signup_meta_title'), robots: { index: false, follow: false } }
}

export default function SignupPage() {
    const t = useTranslations('auth')

    return (
        <div className="flex min-h-screen flex-col bg-white">
            <Navbar />
            <main className="flex flex-grow items-center justify-center px-4 py-24">
                <div className="w-full max-w-md space-y-8 rounded-3xl border border-slate-100 bg-white p-10 shadow-xl shadow-brand-500/5">
                    <div className="text-center">
                        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">{t('signup_title')}</h1>
                        <p className="mt-2 text-sm text-slate-500">{t('signup_subtitle')}</p>
                    </div>
                    <SignupForm />
                </div>
            </main>
            <Footer />
        </div>
    )
}
