import { use } from "react";
import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { Metadata } from 'next'
import { toolList } from '@/lib/tools/registry'
import { getToolUrl } from '@/lib/utils'
import { ArrowRight } from 'lucide-react'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { ToolIcon } from '@/components/tools/ToolIcon'
import { getCreditCost } from '@/lib/credits/config'
import { FavoriteButton } from '@/components/tools/FavoriteButton'
import { ToolFavoritesSection } from '@/components/tools/ToolFavoritesSection'
import { BreadcrumbListJsonLd } from '@/components/JsonLd'

const BASE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://www.viralhighlight.com').replace(/\/$/, '')

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    const t = await getTranslations({ locale, namespace: 'tools_page' })

    return {
        title: `${t('title')} | ViralHighlight`,
        description: t('subtitle'),
        alternates: {
            canonical: `${BASE_URL}/${locale}/tools`,
            languages: {
                en: `${BASE_URL}/en/tools`,
                es: `${BASE_URL}/es/tools`,
                'x-default': `${BASE_URL}/en/tools`,
            },
        },
    }
}

export default function ToolsPage(props: { params: Promise<{ locale: string }> }) {
    const params = use(props.params);

    const {
        locale
    } = params;

    setRequestLocale(locale);
    const t = useTranslations('tools')
    const tPage = useTranslations('tools_page')
    const tCommon = useTranslations('common')

    const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://www.viralhighlight.com'

    return (
        <div className="min-h-screen bg-white">
            <BreadcrumbListJsonLd items={[
                { name: locale === 'es' ? 'Inicio' : 'Home', url: `${BASE_URL}/${locale}` },
                { name: locale === 'es' ? 'Herramientas' : 'Tools', url: `${BASE_URL}/${locale}/tools` },
            ]} />
            <Navbar />
            <section className="border-b border-slate-100 bg-gradient-to-b from-slate-50 to-white px-4 py-12 text-center sm:px-6">
                <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
                    {tPage('title')}
                </h1>
                <p className="mt-3 text-slate-500">
                    {tPage('subtitle')}
                </p>
            </section>
            <ToolFavoritesSection tools={toolList} locale={locale} />
            <section className="px-4 py-16 sm:px-6">
                <div className="mx-auto grid max-w-7xl gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {toolList.map((tool, i) => {
                        const translationKey = tool.nameKey.replace('tools.', '').replace('.name', '')
                        const creditCost = getCreditCost(tool.slug)
                        return (
                            <div key={`${tool.slug}-${i}`} className="relative group">
                                <Link
                                    href={getToolUrl(locale, tool.slug)}
                                    className="card-hover flex flex-col border border-slate-50 p-6 rounded-2xl"
                                >
                                    <div className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${tool.color || 'from-indigo-500 to-cyan-500'} text-white shadow-sm group-hover:scale-105 transition-transform`}>
                                        <ToolIcon iconRef={tool.icon} size={24} className="opacity-90" />
                                    </div>
                                    <h2 className="font-bold text-slate-900 group-hover:text-brand-600 transition-colors">
                                        {t(`${translationKey}.name` as any)}
                                    </h2>
                                    <p className="mt-1.5 text-sm text-slate-500 line-clamp-3">
                                        {t(`${translationKey}.description` as any)}
                                    </p>
                                    <div className="mt-4 flex items-center justify-between">
                                        <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 border border-brand-100 px-2 py-0.5 text-[11px] font-semibold text-brand-700">
                                            ⚡ {creditCost} {creditCost === 1
                                                ? (locale === 'es' ? 'crédito' : 'credit')
                                                : (locale === 'es' ? 'créditos' : 'credits')}
                                        </span>
                                        <div className="flex items-center gap-1 text-sm font-semibold text-brand-600">
                                            {tCommon('use_free')}
                                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                                        </div>
                                    </div>
                                </Link>
                                <FavoriteButton slug={tool.slug} />
                            </div>
                        )
                    })}
                </div>
            </section>
            <Footer />
        </div>
    )
}
