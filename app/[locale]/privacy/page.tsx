import { useTranslations } from 'next-intl'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'

export default function PrivacyPage() {
    const t = useTranslations('legal')

    return (
        <div className="flex min-h-screen flex-col bg-white">
            <Navbar />
            <main className="flex-grow">
                <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:py-24">
                    <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                        {t('privacy_title')}
                    </h1>
                    <p className="mt-4 text-sm text-slate-500">{t('last_updated')}</p>
                    <div className="mt-8 prose prose-slate">
                        <p>{t('privacy_content')}</p>
                        <h3>{t('priv_sec1_title')}</h3>
                        <p>{t('priv_sec1_desc')}</p>
                        <h3>{t('priv_sec2_title')}</h3>
                        <p>{t('priv_sec2_desc')}</p>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    )
}
