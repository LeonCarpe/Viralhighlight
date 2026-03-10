import { useTranslations } from 'next-intl'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'

export default function TermsPage() {
    const t = useTranslations('legal')

    return (
        <div className="flex min-h-screen flex-col bg-white">
            <Navbar />
            <main className="flex-grow">
                <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:py-24">
                    <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                        {t('terms_title')}
                    </h1>
                    <p className="mt-4 text-sm text-slate-500">{t('last_updated')}</p>
                    <div className="mt-8 prose prose-slate">
                        <p>{t('terms_content')}</p>
                        <h3>{t('terms_sec1_title')}</h3>
                        <p>{t('terms_sec1_desc')}</p>
                        <h3>{t('terms_sec2_title')}</h3>
                        <p>{t('terms_sec2_desc')}</p>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    )
}
