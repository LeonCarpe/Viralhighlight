import { Metadata } from 'next'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { unstable_cache } from 'next/cache'
import { sql } from '@/lib/db'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import Link from 'next/link'
import { Clock, Sparkles, Copy, ExternalLink } from 'lucide-react'

export const metadata: Metadata = {
    title: 'Generation History | ViralHighlight',
    description: 'View your recent AI content generations.',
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
    return slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
}

function timeAgo(dateStr: string): string {
    const diff = Date.now() - new Date(dateStr).getTime()
    const mins = Math.floor(diff / 60000)
    if (mins < 1) return 'Just now'
    if (mins < 60) return `${mins}m ago`
    const hours = Math.floor(mins / 60)
    if (hours < 24) return `${hours}h ago`
    return `${Math.floor(hours / 24)}d ago`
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
    const params = await props.params;

    const {
        locale
    } = params;

    const session = await getServerSession(authOptions)
    if (!session?.user?.id) redirect(`/${locale}/login`)

    let history: HistoryEntry[] = []
    try {
        history = await getHistory(session.user.id)
    } catch {
        // Table may not exist yet — show empty state
    }

    return (
        <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950">
            <Navbar />
            <main className="flex-grow">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12">
                    <div className="mb-8">
                        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Generation History</h1>
                        <p className="mt-2 text-slate-500 dark:text-slate-400">Your last 50 AI-generated results.</p>
                    </div>

                    {history.length === 0 ? (
                        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-16 text-center">
                            <Sparkles className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600 mb-4" />
                            <h2 className="text-lg font-bold text-slate-700 dark:text-slate-300">No generations yet</h2>
                            <p className="mt-2 text-sm text-slate-400">Use any tool and your results will appear here.</p>
                            <Link href={`/${locale}/tools`} className="btn-primary mt-6 inline-flex">
                                Browse Tools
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
                                    <div key={entry.id} className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6">
                                        <div className="flex items-start justify-between gap-4 flex-wrap">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs font-bold uppercase tracking-widest text-brand-600 bg-brand-50 dark:bg-brand-950 px-2 py-0.5 rounded-full">
                                                        {formatToolName(entry.tool_slug)}
                                                    </span>
                                                    <span className="text-xs text-slate-400 flex items-center gap-1">
                                                        <Clock size={11} /> {timeAgo(entry.created_at)}
                                                    </span>
                                                    <span className="text-xs text-slate-400">{entry.credits_used} credit{entry.credits_used !== 1 ? 's' : ''}</span>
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
                                                Use again <ExternalLink size={11} />
                                            </Link>
                                        </div>

                                        <div className="mt-4 space-y-2">
                                            {entry.results.slice(0, 3).map((result, i) => (
                                                <div key={i} className="group flex items-start gap-3 rounded-xl bg-slate-50 dark:bg-slate-800 px-4 py-3 text-sm text-slate-700 dark:text-slate-300">
                                                    <span className="flex-1 line-clamp-2">{result}</span>
                                                    <button
                                                        onClick={() => navigator.clipboard.writeText(result)}
                                                        className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0 text-slate-400 hover:text-brand-600"
                                                        title="Copy"
                                                    >
                                                        <Copy size={13} />
                                                    </button>
                                                </div>
                                            ))}
                                            {entry.results.length > 3 && (
                                                <p className="text-xs text-slate-400 pl-4">+{entry.results.length - 3} more results</p>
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
