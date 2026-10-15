import { getTranslations, getLocale } from 'next-intl/server'
import type { Metadata } from 'next'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import ViralLibraryClient from '@/components/viral-library/ViralLibraryClient'
import { ArrowRight, Library, Magnet, Video, Hash, FileText, Calendar, Lock, Zap } from 'lucide-react'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

const BASE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://www.viralhighlight.com').replace(/\/$/, '')

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    const t = await getTranslations('nav')
    return {
        title: `${t('viral_library')} — ViralHighlight`,
        description: 'Explore the world\'s best viral social media posts. Search by niche, platform, hook type, and content format. Copy hooks and generate ideas for your own content.',
        alternates: {
            canonical: `${BASE_URL}/${locale}/viral-library`,
            languages: {
                en: `${BASE_URL}/en/viral-library`,
                es: `${BASE_URL}/es/viral-library`,
                'x-default': `${BASE_URL}/en/viral-library`,
            },
        },
    }
}

export default async function ViralLibraryPage() {
    const t = await getTranslations()
    const th = await getTranslations('library_hub')
    const locale = await getLocale()
    const session = await getServerSession(authOptions)
    const isPro = (session?.user as { plan?: string } | null)?.plan === 'pro'

    if (!isPro) {
        return (
            <div className="min-h-screen bg-slate-50">
                <Navbar />
                <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 text-center">
                    <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-10 max-w-md w-full">
                        <div className="w-16 h-16 bg-brand-100 rounded-2xl flex items-center justify-center mx-auto mb-5">
                            <Lock className="w-8 h-8 text-brand-600" />
                        </div>
                        <h1 className="text-2xl font-extrabold text-slate-900 mb-2">
                            {locale === 'es' ? 'Biblioteca Viral — Solo Pro' : 'Viral Library — Pro Only'}
                        </h1>
                        <p className="text-slate-500 text-sm mb-6 leading-relaxed">
                            {locale === 'es'
                                ? 'Accede a la base de datos de los mejores contenidos virales. Disponible solo para usuarios Pro.'
                                : 'Access the database of the best viral content. Available only for Pro subscribers.'}
                        </p>
                        <Link
                            href={`/${locale}/pricing`}
                            className="inline-flex items-center gap-2 px-6 py-3 bg-brand-600 text-white font-bold rounded-xl hover:bg-brand-700 transition-colors shadow-md w-full justify-center"
                        >
                            <Zap className="w-4 h-4" />
                            {locale === 'es' ? 'Ver planes Pro' : 'See Pro plans'}
                        </Link>
                    </div>
                </div>
                <Footer />
            </div>
        )
    }

    const staticCategories = [
        { id: 'hooks', icon: <Magnet className="h-5 w-5" />, color: 'from-blue-500 to-indigo-600', href: `/${locale}/viral-library/hooks` },
        { id: 'ideas', icon: <Video className="h-5 w-5" />, color: 'from-purple-500 to-pink-600', href: `/${locale}/viral-library/video-ideas` },
        { id: 'hashtags', icon: <Hash className="h-5 w-5" />, color: 'from-amber-500 to-orange-600', href: `/${locale}/viral-library/hashtags` },
        { id: 'structures', icon: <FileText className="h-5 w-5" />, color: 'from-emerald-500 to-teal-600', href: `/${locale}/viral-library/structures` },
        { id: 'plans', icon: <Calendar className="h-5 w-5" />, color: 'from-cyan-500 to-blue-600', href: `/${locale}/viral-library/content-plans` },
    ]

    return (
        <div className="min-h-screen bg-slate-50">
            <Navbar />

            {/* Hero */}
            <section className="bg-gradient-to-b from-slate-900 to-slate-800 text-white pt-16 pb-12 px-4 sm:px-6">
                <div className="mx-auto max-w-4xl text-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 text-xs font-bold uppercase tracking-wider border border-brand-500/30 mb-4">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75" />
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-400" />
                        </span>
                        Live Intelligence Database
                    </div>
                    <h1 className="text-4xl font-extrabold sm:text-5xl tracking-tight">
                        {t('nav.viral_library')}
                    </h1>
                    <p className="mt-4 text-lg text-slate-300 max-w-2xl mx-auto">
                        {th('hero_description')}
                    </p>
                </div>
            </section>

            {/* Viral Library Client — stats, search, filters, all sections */}
            <ViralLibraryClient />

            {/* Static Content Libraries */}
            <section className="bg-white border-t border-slate-100 py-14 px-4 sm:px-6">
                <div className="mx-auto max-w-6xl">
                    <div className="flex items-center gap-3 mb-6">
                        <Library className="w-5 h-5 text-brand-500" />
                        <h2 className="text-xl font-extrabold text-slate-900">Content Libraries</h2>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                        {staticCategories.map(cat => (
                            <Link
                                key={cat.id}
                                href={cat.href}
                                className="group flex flex-col items-center text-center p-5 rounded-2xl border border-slate-100 bg-slate-50 hover:bg-white hover:shadow-md hover:-translate-y-0.5 transition-all"
                            >
                                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${cat.color} text-white flex items-center justify-center shadow-sm mb-3`}>
                                    {cat.icon}
                                </div>
                                <p className="text-sm font-bold text-slate-900 group-hover:text-brand-600 transition-colors leading-snug">
                                    {t(`library_categories.${cat.id}.title` as any)}
                                </p>
                                <div className="mt-3 flex items-center gap-1 text-xs font-bold text-brand-500">
                                    {th('explore_button')} <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="bg-brand-900 py-14 px-4 sm:px-6 text-white">
                <div className="mx-auto max-w-3xl text-center">
                    <h2 className="text-2xl font-extrabold">{th('not_found_title')}</h2>
                    <p className="mt-3 text-brand-200">{th('not_found_desc')}</p>
                    <Link
                        href={`/${locale}/tools`}
                        className="mt-8 inline-flex items-center gap-2 px-8 py-3.5 bg-white text-brand-900 font-bold rounded-xl hover:bg-brand-50 transition-colors shadow-lg"
                    >
                        {t('hero.cta_secondary')} <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
            </section>

            <Footer />
        </div>
    )
}
