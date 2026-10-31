import type { Metadata } from 'next'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { getTranslations } from 'next-intl/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { toolList } from '@/lib/tools/registry'
import { ToolIcon } from '@/components/tools/ToolIcon'
import { getToolUrl } from '@/lib/utils'
import { ArrowRight, Zap } from 'lucide-react'
import OnboardingModal from '@/components/OnboardingModal'
import { CreditsCard } from '@/components/dashboard/CreditsCard'

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await props.params
    const t = await getTranslations({ locale, namespace: 'dashboard_page' })
    return { title: t('meta_title'), description: t('meta_description') }
}

export default async function DashboardPage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params;
    const { locale } = params
    const tx = await getTranslations({ locale, namespace: 'dashboard_page' })
    const [t, session, tTools] = await Promise.all([
        getTranslations('dashboard'),
        getServerSession(authOptions),
        getTranslations({ locale, namespace: 'tools' }),
    ])

    return (
        <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-zinc-950">
            <Navbar />
            <main className="flex-grow pt-24 pb-20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

                    {/* Header Section */}
                    <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between mb-12">
                        <div>
                            <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl">
                                {t('welcome')} <span className="text-brand-600">{session?.user?.name || t('welcome_creator')}</span>
                            </h1>
                            <p className="mt-2 text-lg text-zinc-500 dark:text-zinc-600">
                                {t('subtitle')}
                            </p>
                        </div>

                        {/* Credits Card — loaded client-side to keep TTFB fast */}
                        {session?.user && (
                            <CreditsCard
                                locale={locale}
                                labelCredits={t('remaining_credits')}
                                labelBuyMore={t('buy_more')}
                            />
                        )}
                    </div>

                    {/* Tools Grid */}
                    <div className="mb-8 flex items-center justify-between">
                        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                            <Zap className="h-5 w-5 text-amber-500" />
                            {t('tools_access')}
                        </h2>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {toolList.map((tool) => {
                            const key = tool.nameKey.replace('tools.', '').replace('.name', '')
                            return (
                                <Link
                                    key={tool.slug}
                                    href={getToolUrl(locale, tool.slug)}
                                    className="group relative flex flex-col rounded-2xl bg-white dark:bg-zinc-900 p-6 shadow-sm border border-zinc-100 dark:border-zinc-800 hover:border-brand-200 dark:hover:border-brand-900 transition-all hover:shadow-md"
                                >
                                    <div className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${tool.color || 'from-indigo-500 to-cyan-500'} text-white shadow-sm group-hover:scale-105 transition-transform`}>
                                        <ToolIcon iconRef={tool.icon} size={24} className="opacity-90" />
                                    </div>
                                    <h3 className="font-bold text-zinc-900 dark:text-zinc-50 group-hover:text-brand-600 transition-colors">
                                        {tTools(`${key}.name` as any)}
                                    </h3>
                                    <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-600 line-clamp-3 leading-relaxed">
                                        {tTools(`${key}.description` as any)}
                                    </p>
                                    <div className="mt-4 flex items-center gap-1 text-sm font-bold text-brand-600 opacity-0 group-hover:opacity-100 transition-opacity">
                                        {tx('use_now')}
                                        <ArrowRight className="h-4 w-4" />
                                    </div>
                                </Link>
                            )
                        })}
                    </div>
                </div>
            </main>
            <Footer />
            <OnboardingModal locale={locale} />
        </div>
    )
}

