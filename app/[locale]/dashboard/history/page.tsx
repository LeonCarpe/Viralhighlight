import { getTranslations } from 'next-intl/server'
import { Metadata } from 'next'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { unstable_cache } from 'next/cache'
import { sql } from '@/lib/db'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import PageHero from '@/components/editorial/PageHero'
import Link from 'next/link'
import { Clock, Sparkles, ExternalLink } from 'lucide-react'
import { formatTimeAgo } from '@/lib/i18n/relative-time'
import { CopyButton } from '@/components/history/CopyButton'

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await props.params
    const t = await getTranslations({ locale, namespace: 'history_page' })
    return { title: t('meta_title'), description: t('meta_description') }
}

interface HistoryEntry {
    id: number
    tool_slug: string
    input_data: Record<string, string>
    results: string[]
    locale: string
    credits_used: number
    created_at: string
}

function formatToolName(slug: string): string {
    return slug
        .split('-')
        .map(w => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ')
}

const getHistory = unstable_cache(
    async (userId: string) => {
        const rows = await sql`
            SELECT id, tool_slug, input_data, results, locale, credits_used, created_at
            FROM generation_history
            WHERE user_id = ${userId}
            ORDER BY created_at DESC
            LIMIT 50
        `
        return rows as unknown as HistoryEntry[]
    },
    ['generation-history'],
    { revalidate: 60, tags: ['history'] }
)

export default async function HistoryPage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params

    const { locale } = params
    const tx = await getTranslations({ locale, namespace: 'history_page' })

    const session = await getServerSession(authOptions)
    if (!session?.user?.id) redirect(`/${locale}/login`)

    let history: HistoryEntry[] = []
    try {
        history = await getHistory(session.user.id)
    } catch {
        // Table may not exist yet — show empty state
    }

    return (
        <div className="flex min-h-screen flex-col bg-[#f1eee7]">
            <Navbar />
            <main className="flex-grow">
                <PageHero
                    size="md"
                    eyebrow="Dashboard"
                    title={tx('generation_history')}
                    lede={tx('your_last_50_ai_generated_results')}
                    stripLeft={`${history.length} / 50`}
                    stripRight="ViralHighlight"
                />
                <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
                    {history.length === 0 ? (
                        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-16 text-center">
                            <Sparkles className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600 mb-4" />
                            <h2 className="text-lg font-bold text-slate-700 dark:text-slate-300">
                                {tx('no_generations_yet')}
                            </h2>
                            <p className="mt-2 text-sm text-slate-400">{tx('use_any_tool_and_your_results')}</p>
                            <Link href={`/${locale}/tools`} className="btn-primary mt-6 inline-flex">
                                {tx('browse_tools')}
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {history.map(entry => {
                                const inputSummary = Object.values(entry.input_data)
                                    .filter(v => typeof v === 'string' && v.length > 0)
                                    .slice(0, 2)
                                    .join(' · ')
                                    .slice(0, 120)

                                return (
                                    <div
                                        key={entry.id}
                                        className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6"
                                    >
                                        <div className="flex items-start justify-between gap-4 flex-wrap">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs font-bold uppercase tracking-widest text-brand-600 bg-brand-50 dark:bg-brand-950 px-2 py-0.5 rounded-full">
                                                        {formatToolName(entry.tool_slug)}
                                                    </span>
                                                    <span className="text-xs text-slate-400 flex items-center gap-1">
                                                        <Clock size={11} />{' '}
                                                        {formatTimeAgo(entry.created_at, locale, tx('just_now'))}
                                                    </span>
                                                    <span className="text-xs text-slate-400">
                                                        {entry.credits_used} credit{entry.credits_used !== 1 ? 's' : ''}
                                                    </span>
                                                </div>
                                                {inputSummary && (
                                                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 italic line-clamp-1">
                                                        "{inputSummary}"
                                                    </p>
                                                )}
                                            </div>
                                            <Link
                                                href={`/${locale}/tools/${entry.tool_slug}`}
                                                className="flex items-center gap-1 text-xs text-slate-400 hover:text-brand-600 transition-colors shrink-0"
                                            >
                                                {tx('use_again')} <ExternalLink size={11} />
                                            </Link>
                                        </div>

                                        <div className="mt-4 space-y-2">
                                            {entry.results.slice(0, 3).map((result, i) => (
                                                <div
                                                    key={i}
                                                    className="group flex items-start gap-3 rounded-xl bg-slate-50 dark:bg-slate-800 px-4 py-3 text-sm text-slate-700 dark:text-slate-300"
                                                >
                                                    <span className="flex-1 line-clamp-2">{result}</span>
                                                    <CopyButton text={result} title={tx('copy')} />
                                                </div>
                                            ))}
                                            {entry.results.length > 3 && (
                                                <p className="text-xs text-slate-400 pl-4">
                                                    {tx('more_results', { count: entry.results.length - 3 })}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </div>
            </main>
            <Footer />
        </div>
    )
}
