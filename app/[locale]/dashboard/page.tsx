import type { Metadata } from 'next'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import PageHero from '@/components/editorial/PageHero'
import { getTranslations } from 'next-intl/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { toolList } from '@/lib/tools/registry'
import { ToolIcon } from '@/components/tools/ToolIcon'
import { getToolUrl } from '@/lib/utils'
import OnboardingModal from '@/components/OnboardingModal'
import { CreditsCard } from '@/components/dashboard/CreditsCard'

const ACCENT_CYCLE = 7
const ACCENTS: Record<number, string> = { 0: 'bg-brand-300 hover:bg-brand-300', 3: 'bg-accent-500 hover:bg-accent-500' }

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await props.params
    const t = await getTranslations({ locale, namespace: 'dashboard_page' })
    return { title: t('meta_title'), description: t('meta_description') }
}

export default async function DashboardPage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params
    const { locale } = params
    const tx = await getTranslations({ locale, namespace: 'dashboard_page' })
    const [t, session, tTools] = await Promise.all([
        getTranslations('dashboard'),
        getServerSession(authOptions),
        getTranslations({ locale, namespace: 'tools' }),
    ])

    return (
        <div className="flex min-h-screen flex-col bg-[#f1eee7]">
            <Navbar />
            <main className="flex-grow" id="main-content">
                <PageHero
                    size="md"
                    eyebrow={tx('page_eyebrow')}
                    title={
                        <>
                            {t('welcome')}{' '}
                            <span className="headline-highlight">{session?.user?.name || t('welcome_creator')}</span>
                        </>
                    }
                    lede={t('subtitle')}
                    stripLeft={t('tools_access')}
                    stripRight={`01 — ${String(toolList.length).padStart(2, '0')}`}
                />

                <div className="ed-wrap py-12">
                    {/* Credits Card — loaded client-side to keep TTFB fast */}
                    {session?.user && (
                        <div className="mb-10 flex justify-end">
                            <CreditsCard
                                locale={locale}
                                labelCredits={t('remaining_credits')}
                                labelBuyMore={t('buy_more')}
                            />
                        </div>
                    )}

                    <div className="ed-grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {toolList.map((tool, i) => {
                            const key = tool.nameKey.replace('tools.', '').replace('.name', '')
                            const accent = ACCENTS[i % ACCENT_CYCLE] ?? ''
                            return (
                                <Link
                                    key={tool.slug}
                                    href={getToolUrl(locale, tool.slug)}
                                    className={`ed-cell group min-h-[220px] text-zinc-900 ${accent}`}
                                >
                                    <span className="ed-meta">{String(i + 1).padStart(2, '0')}</span>
                                    <span className="mt-5">
                                        <ToolIcon iconRef={tool.icon} size={24} />
                                    </span>
                                    <h3 className="mt-4 font-display text-xl font-bold leading-[1.05] tracking-[-0.05em]">
                                        {tTools(`${key}.name` as any)}
                                    </h3>
                                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-zinc-600">
                                        {tTools(`${key}.description` as any)}
                                    </p>
                                    <span className="mt-auto pt-5 text-xs font-extrabold">
                                        {tx('use_now')} <span aria-hidden="true">↗</span>
                                    </span>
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
