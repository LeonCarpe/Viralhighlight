import { getTranslations, getLocale } from 'next-intl/server'
import type { Metadata } from 'next'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import PageHero from '@/components/editorial/PageHero'
import ViralLibraryClient from '@/components/viral-library/ViralLibraryClient'
import { ArrowRight, Library, Magnet, Video, Hash, FileText, Calendar, Lock, Zap } from 'lucide-react'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { alternateLanguages } from '@/lib/i18n/locales'

const BASE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://viralhighlight.com').replace(/\/$/, '')

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    const t = await getTranslations('nav')
    return {
        title: `${t('viral_library')} — ViralHighlight`,
        description: (await getTranslations({ locale, namespace: 'library_hub' }))('meta_description'),
        alternates: {
            canonical: `${BASE_URL}/${locale}/viral-library`,
            languages: alternateLanguages(BASE_URL, '/viral-library'),
        },
    }
}

export default async function ViralLibraryPage() {
    const t = await getTranslations()
    const th = await getTranslations('library_hub')
    const locale = await getLocale()
    const tx = await getTranslations({ locale, namespace: 'viral_library_page' })
    const session = await getServerSession(authOptions)
    const isPro = (session?.user as { plan?: string } | null)?.plan === 'pro'

    if (!isPro) {
        return (
            <div className="min-h-screen bg-[#f1eee7]">
                <Navbar />
                <main id="main-content">
                    <PageHero
                        dark
                        eyebrow={t('nav.viral_library')}
                        title={tx('viral_library_pro_only')}
                        lede={tx('access_the_database_of_the_best')}
                        image={{ src: '/img/redes.png', width: 326, height: 349 }}
                        stripLeft="Pro"
                        stripRight="ViralHighlight"
                    >
                        <Link href={`/${locale}/pricing`} className="button button-lime">
                            {tx('see_pro_plans')} <span>↗</span>
                        </Link>
                    </PageHero>
                </main>
                <Footer />
            </div>
        )
    }

    const staticCategories = [
        { id: 'hooks', icon: <Magnet className="h-6 w-6" />, href: `/${locale}/viral-library/hooks` },
        { id: 'ideas', icon: <Video className="h-6 w-6" />, href: `/${locale}/viral-library/video-ideas` },
        { id: 'hashtags', icon: <Hash className="h-6 w-6" />, href: `/${locale}/viral-library/hashtags` },
        { id: 'structures', icon: <FileText className="h-6 w-6" />, href: `/${locale}/viral-library/structures` },
        { id: 'plans', icon: <Calendar className="h-6 w-6" />, href: `/${locale}/viral-library/content-plans` },
    ]

    return (
        <div className="min-h-screen bg-[#f1eee7]">
            <Navbar />

            <main id="main-content">
                <PageHero
                    dark
                    eyebrow={th('live_badge')}
                    title={t('nav.viral_library')}
                    lede={th('hero_description')}
                    image={{ src: '/img/redes.png', width: 326, height: 349 }}
                    stripLeft={th('content_libraries')}
                    stripRight="TikTok · Instagram · YouTube"
                />

                {/* Viral Library Client — stats, search, filters, all sections */}
                <ViralLibraryClient />

                {/* Static Content Libraries */}
                <section className="ed-wrap py-16">
                    <h2 className="ed-eyebrow mb-4 text-zinc-900">{th('content_libraries')}</h2>
                    <div className="ed-grid sm:grid-cols-2 lg:grid-cols-5">
                        {staticCategories.map((cat, i) => (
                            <Link key={cat.id} href={cat.href} className="ed-cell min-h-[190px] text-zinc-900">
                                <span className="ed-meta">{String(i + 1).padStart(2, '0')}</span>
                                <span className="mt-5">{cat.icon}</span>
                                <p className="mt-4 font-display text-xl font-bold leading-[1.05] tracking-[-0.05em]">
                                    {t(`library_categories.${cat.id}.title` as any)}
                                </p>
                                <span className="mt-auto pt-6 text-xs font-extrabold">
                                    {th('explore_button')} <span aria-hidden="true">↗</span>
                                </span>
                            </Link>
                        ))}
                    </div>
                </section>

                {/* CTA */}
                <section className="bg-brand-300 py-20 text-zinc-900">
                    <div className="ed-wrap">
                        <h2 className="ed-h2 max-w-3xl">{th('not_found_title')}</h2>
                        <p className="mt-5 max-w-xl text-sm leading-relaxed">{th('not_found_desc')}</p>
                        <Link href={`/${locale}/tools`} className="ed-btn-dark mt-8">
                            {t('hero.cta_secondary')} <span aria-hidden="true">↗</span>
                        </Link>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    )
}
