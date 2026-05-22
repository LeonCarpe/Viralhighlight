import type { Metadata } from 'next'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { getTranslations } from 'next-intl/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { toolList } from '@/lib/tools/registry'
import { getCredits } from '@/lib/credits/service'
import { ToolIcon } from '@/components/tools/ToolIcon'
import { getToolUrl } from '@/lib/utils'
import { ArrowRight, Zap, Coins, ChevronRight } from 'lucide-react'
import OnboardingModal from '@/components/OnboardingModal'

export const metadata: Metadata = {
    title: 'Dashboard — ViralHighlight',
    description: 'Your AI generator dashboard.',
}

export default async function DashboardPage({ params }: { params: { locale: string } }) {
    const { locale } = params
    const [t, session] = await Promise.all([
        getTranslations('dashboard'),
        getServerSession(authOptions),
    ])

    const userId = session?.user?.id
    let creditInfo = { remaining: 0 }

    if (userId) {
        try {
            const info = await getCredits(userId)
            creditInfo = { remaining: info.remaining }
        } catch (e) {
            console.error('Failed to fetch credits', e)
        }
    }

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

                        {/* Credits Card */}
                        <div className="relative group overflow-hidden rounded-3xl bg-white dark:bg-zinc-900 p-6 shadow-sm border border-zinc-200 dark:border-zinc-800 transition-all hover:shadow-md md:w-64">
                            <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-brand-500/5 blur-2xl group-hover:bg-brand-500/10 transition-colors" />
                            <div className="relative z-10">
                                <div className="flex items-center gap-2 text-brand-600 mb-3">
                                    <Coins className="h-5 w-5" />
                                    <span className="text-xs font-bold uppercase tracking-wider">{t('remaining_credits')}</span>
                                </div>
                                <div className="flex items-baseline gap-1">
                                    <span className="text-4xl font-black text-zinc-900 dark:text-zinc-50">
                                        {creditInfo.remaining.toLocaleString()}
                                    </span>
                                </div>
                                <Link
                                    href={`/${locale}/pricing`}
                                    className="mt-4 flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-700 transition-colors"
                                >
                                    {t('buy_more')} <ChevronRight className="h-3 w-3" />
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* Tools Grid */}
                    <div className="mb-8 flex items-center justify-between">
                        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                            <Zap className="h-5 w-5 text-amber-500" />
                            {t('tools_access')}
                        </h2>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {toolList.map((tool, i) => {
                            const translationKey = tool.nameKey.replace('tools.', '').replace('.name', '')
                            const tTools = t
                            return (
                                <Link
                                    key={`${tool.slug}-${i}`}
                                    href={getToolUrl(locale, tool.slug)}
                                    className="group relative flex flex-col rounded-2xl bg-white dark:bg-zinc-900 p-6 shadow-sm border border-zinc-100 dark:border-zinc-800 hover:border-brand-200 dark:hover:border-brand-900 transition-all hover:shadow-md"
                                >
                                    <div className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${tool.color || 'from-indigo-500 to-cyan-500'} text-white shadow-sm group-hover:scale-105 transition-transform`}>
                                        <ToolIcon iconRef={tool.icon} size={24} className="opacity-90" />
                                    </div>
                                    <h3 className="font-bold text-zinc-900 dark:text-zinc-50 group-hover:text-brand-600 transition-colors">
                                        <ToolHeader translationKey={translationKey} locale={locale} />
                                    </h3>
                                    <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-600 line-clamp-3 leading-relaxed">
                                        <ToolDescription translationKey={translationKey} locale={locale} />
                                    </p>
                                    <div className="mt-4 flex items-center gap-1 text-sm font-bold text-brand-600 opacity-0 group-hover:opacity-100 transition-opacity">
                                        {locale === 'es' ? 'Usar ahora' : 'Use Now'}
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

/**
 * Since getServerSession and getTranslations are server-side, 
 * we use simple components to handle the dynamic translation keys 
 * which avoid TS errors in the main render.
 */
async function ToolHeader({ translationKey, locale }: { translationKey: string, locale: string }) {
    const t = await getTranslations({ locale, namespace: 'tools' })
    return <>{t(`${translationKey}.name` as any)}</>
}

async function ToolDescription({ translationKey, locale }: { translationKey: string, locale: string }) {
    const t = await getTranslations({ locale, namespace: 'tools' })
    return <>{t(`${translationKey}.description` as any)}</>
}
