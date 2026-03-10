import { useTranslations } from 'next-intl'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import Link from 'next/link'

export default function BlogPage() {
    const t = useTranslations('nav')

    return (
        <div className="flex min-h-screen flex-col bg-slate-50">
            <Navbar />
            <main className="flex-grow">
                <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
                    <div className="text-center">
                        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                            {t('blog_title')}
                        </h1>
                        <p className="mx-auto mt-4 max-w-2xl text-xl text-slate-600">
                            {t('blog_subtitle')}
                        </p>
                    </div>

                    <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                        {/* Placeholder posts */}
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:shadow-md">
                                <div className="aspect-video bg-slate-100 p-8 flex items-center justify-center text-slate-400 font-bold uppercase tracking-widest text-xs">
                                    {t('feature_coming_soon')}
                                </div>
                                <div className="p-6">
                                    <div className="text-xs font-bold uppercase text-brand-600">{t('growth_tips')}</div>
                                    <h3 className="mt-2 text-xl font-bold text-slate-900">{t('how_to_viral')}</h3>
                                    <p className="mt-3 text-sm text-slate-500 line-clamp-2">
                                        {t('how_to_viral_desc')}
                                    </p>
                                    <div className="mt-6">
                                        <span className="text-sm font-medium text-slate-400 flex items-center gap-2">
                                            {t('coming_soon')}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    )
}
