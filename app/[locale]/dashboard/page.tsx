import type { Metadata } from 'next'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { getTrendReport } from '@/lib/trend-engine/demo-data'
import { viralLibraryDB } from '@/lib/data/viral-library-db'
import {
    TrendingUp, Zap, BookmarkCheck, Flame, ArrowRight,
    Library, Radar, BarChart3, Lightbulb, ChevronRight,
    Eye, Share2, Hash,
} from 'lucide-react'

export const metadata: Metadata = {
    title: 'Dashboard — ViralHighlight',
    description: 'Your viral content intelligence hub. Trends, tools, and insights in one place.',
}

function formatNum(n: number): string {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
    if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`
    return String(n)
}

const QUICK_LINKS = [
    {
        href: '/dashboard/viral-radar',
        icon: Radar,
        label: 'Viral Radar',
        description: 'Track accounts & get alerts',
        color: 'from-rose-500 to-orange-500',
        bg: 'bg-rose-50',
        iconColor: 'text-rose-600',
    },
    {
        href: '/dashboard/trend-discovery',
        icon: TrendingUp,
        label: 'Trend Discovery',
        description: 'Spot emerging patterns early',
        color: 'from-emerald-500 to-teal-500',
        bg: 'bg-emerald-50',
        iconColor: 'text-emerald-600',
    },
    {
        href: '/viral-library',
        icon: Library,
        label: 'Viral Library',
        description: 'Browse high-performing content',
        color: 'from-violet-500 to-brand-600',
        bg: 'bg-violet-50',
        iconColor: 'text-violet-600',
    },
    {
        href: '/dashboard/saved-inspiration',
        icon: BookmarkCheck,
        label: 'Saved Ideas',
        description: 'Your bookmarked inspiration',
        color: 'from-amber-500 to-yellow-500',
        bg: 'bg-amber-50',
        iconColor: 'text-amber-600',
    },
    {
        href: '/tools',
        icon: Zap,
        label: 'AI Tools',
        description: '20 tools to create viral content',
        color: 'from-brand-500 to-indigo-600',
        bg: 'bg-brand-50',
        iconColor: 'text-brand-600',
    },
    {
        href: '/dashboard/comparison',
        icon: BarChart3,
        label: 'Comparison',
        description: 'Compare content performance',
        color: 'from-slate-500 to-slate-700',
        bg: 'bg-slate-50',
        iconColor: 'text-slate-600',
    },
]

const TOP_TOOLS = [
    { name: 'Hook Generator', slug: 'hook-generator', category: 'hooks' },
    { name: 'Viral Trend Detector', slug: 'viral-trend-detector', category: 'analysis' },
    { name: 'Caption Generator', slug: 'caption-generator', category: 'captions' },
    { name: 'Hashtag Generator', slug: 'hashtag-generator', category: 'hashtags' },
    { name: 'Script Generator', slug: 'script-generator', category: 'scripts' },
]

export default function DashboardPage() {
    const report = getTrendReport()
    const topPosts = viralLibraryDB
        .sort((a, b) => b.viralityScore - a.viralityScore)
        .slice(0, 6)
    const topTrends = report.overallTrends.slice(0, 4)
    const topHooks = report.hookTrends.slice(0, 3)

    const PLATFORM_BADGE: Record<string, string> = {
        tiktok: 'bg-black text-white',
        instagram: 'bg-gradient-to-tr from-pink-500 to-orange-400 text-white',
        youtube: 'bg-red-600 text-white',
    }

    return (
        <div className="flex min-h-screen flex-col bg-slate-50">
            <Navbar />
            <main className="flex-grow">

                {/* ── Header ───────────────────────────────────────────── */}
                <div className="bg-brand-900 pt-20 pb-28 text-white">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-brand-700/50 bg-brand-800/50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-200">
                            <span className="relative flex h-2 w-2">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                            </span>
                            Intelligence Hub
                        </div>
                        <h1 className="mb-2 text-3xl font-extrabold tracking-tight md:text-4xl">
                            Welcome back{' '}
                            <span className="text-brand-400">Creator</span>
                        </h1>
                        <p className="max-w-xl text-brand-100/80">
                            Your viral content command center. Monitor trends, find inspiration, and generate content with AI.
                        </p>

                        {/* Stats Strip */}
                        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
                            <StatCard
                                icon={<TrendingUp className="h-5 w-5" />}
                                label="Active Trends"
                                value={report.totalTrendsDetected.toString()}
                                sub={`${report.strongTrends} strong signals`}
                                color="from-emerald-700/50 to-teal-600/50"
                            />
                            <StatCard
                                icon={<Flame className="h-5 w-5" />}
                                label="Viral Posts"
                                value={viralLibraryDB.length.toString()}
                                sub="In your library"
                                color="from-rose-700/50 to-orange-600/50"
                            />
                            <StatCard
                                icon={<Zap className="h-5 w-5" />}
                                label="AI Tools"
                                value="20"
                                sub="Ready to use"
                                color="from-brand-700/50 to-indigo-600/50"
                            />
                            <StatCard
                                icon={<Hash className="h-5 w-5" />}
                                label="Hook Patterns"
                                value={report.hookTrends.length.toString()}
                                sub="Detected this week"
                                color="from-amber-700/50 to-yellow-600/50"
                            />
                        </div>
                    </div>
                </div>

                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-14 pb-20 space-y-10">

                    {/* ── Quick Access Grid ─────────────────────────────── */}
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                        {QUICK_LINKS.map(link => {
                            const Icon = link.icon
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className="group flex flex-col items-center gap-2 rounded-2xl bg-white p-4 text-center shadow-sm border border-slate-100 hover:border-brand-200 hover:shadow-md transition-all"
                                >
                                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${link.bg} group-hover:scale-110 transition-transform`}>
                                        <Icon className={`h-5 w-5 ${link.iconColor}`} />
                                    </div>
                                    <span className="text-xs font-bold text-slate-800 leading-tight">{link.label}</span>
                                    <span className="text-[10px] text-slate-400 leading-tight hidden sm:block">{link.description}</span>
                                </Link>
                            )
                        })}
                    </div>

                    {/* ── Main 2-col grid ───────────────────────────────── */}
                    <div className="grid gap-8 lg:grid-cols-3">

                        {/* Left: Trends + Top Posts (2/3 width) */}
                        <div className="lg:col-span-2 space-y-8">

                            {/* Trending Signals */}
                            <section className="rounded-3xl bg-white p-6 shadow-sm border border-slate-100">
                                <div className="mb-5 flex items-center justify-between">
                                    <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                                        <TrendingUp className="h-5 w-5 text-emerald-500" />
                                        Trending Signals
                                    </h2>
                                    <Link
                                        href="/dashboard/trend-discovery"
                                        className="flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-700"
                                    >
                                        See all <ChevronRight className="h-3.5 w-3.5" />
                                    </Link>
                                </div>

                                <div className="space-y-3">
                                    {topTrends.map(trend => (
                                        <div key={trend.id} className="flex items-start gap-3 rounded-xl border border-slate-100 p-3 hover:bg-slate-50 transition-colors">
                                            <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white text-xs font-black ${
                                                trend.status === 'strong' ? 'bg-emerald-500' :
                                                trend.status === 'emerging' ? 'bg-amber-500' : 'bg-slate-400'
                                            }`}>
                                                {trend.trendScore}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-sm font-bold text-slate-900 truncate">{trend.name}</p>
                                                <p className="text-xs text-slate-500 line-clamp-1">{trend.actionableInsight}</p>
                                                <div className="mt-1.5 flex flex-wrap gap-1">
                                                    {trend.niches.slice(0, 2).map(n => (
                                                        <span key={n} className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-bold text-brand-700 capitalize">{n}</span>
                                                    ))}
                                                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold capitalize ${
                                                        trend.status === 'strong' ? 'bg-emerald-50 text-emerald-700' :
                                                        trend.status === 'emerging' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600'
                                                    }`}>{trend.status}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>

                            {/* Top Viral Posts */}
                            <section className="rounded-3xl bg-white p-6 shadow-sm border border-slate-100">
                                <div className="mb-5 flex items-center justify-between">
                                    <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                                        <Flame className="h-5 w-5 text-rose-500" />
                                        Top Viral Content
                                    </h2>
                                    <Link
                                        href="/viral-library"
                                        className="flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-700"
                                    >
                                        Browse library <ChevronRight className="h-3.5 w-3.5" />
                                    </Link>
                                </div>

                                <div className="grid gap-3 sm:grid-cols-2">
                                    {topPosts.map(post => (
                                        <div key={post.id} className="flex flex-col gap-2 rounded-xl border border-slate-100 p-3 hover:bg-slate-50 transition-colors">
                                            <div className="flex items-center justify-between">
                                                <span className={`rounded px-1.5 py-0.5 text-[10px] font-black uppercase ${PLATFORM_BADGE[post.platform] ?? 'bg-slate-200 text-slate-700'}`}>
                                                    {post.platform}
                                                </span>
                                                <span className="text-[10px] font-bold text-amber-600">{post.viralityScore}/100</span>
                                            </div>
                                            <p className="text-xs font-semibold text-slate-800 line-clamp-2 leading-snug">
                                                &ldquo;{post.hookText}&rdquo;
                                            </p>
                                            <div className="flex items-center gap-3 text-[11px] text-slate-400">
                                                <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{formatNum(post.views)}</span>
                                                <span className="flex items-center gap-1"><Share2 className="h-3 w-3" />{formatNum(post.shares)}</span>
                                                <span className="ml-auto capitalize text-slate-400">{post.niche}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        </div>

                        {/* Right sidebar (1/3 width) */}
                        <div className="space-y-6">

                            {/* Top Hook Patterns */}
                            <section className="rounded-3xl bg-white p-6 shadow-sm border border-slate-100">
                                <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900">
                                    <Lightbulb className="h-5 w-5 text-amber-500" />
                                    Hot Hook Patterns
                                </h2>
                                <div className="space-y-3">
                                    {topHooks.map(hook => (
                                        <div key={hook.id} className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                                            <p className="text-xs font-bold text-slate-900 mb-1">&ldquo;{hook.template}&rdquo;</p>
                                            <p className="text-[11px] text-slate-500 line-clamp-2">{hook.whyItWorks}</p>
                                            <div className="mt-2 flex items-center gap-2">
                                                <span className="text-[10px] font-bold text-emerald-600">{hook.postCount} posts</span>
                                                <span className="text-[10px] text-slate-400">·</span>
                                                <span className="text-[10px] font-bold text-brand-600">{hook.avgEngagementRate.toFixed(1)}% eng.</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <Link
                                    href="/dashboard/trend-discovery"
                                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-brand-100 bg-brand-50 py-2 text-xs font-bold text-brand-700 hover:bg-brand-100 transition-colors"
                                >
                                    View all patterns <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                            </section>

                            {/* Recommended Tools */}
                            <section className="rounded-3xl bg-white p-6 shadow-sm border border-slate-100">
                                <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900">
                                    <Zap className="h-5 w-5 text-brand-500" />
                                    Recommended Tools
                                </h2>
                                <div className="space-y-2">
                                    {TOP_TOOLS.map(tool => (
                                        <Link
                                            key={tool.slug}
                                            href={`/tools/${tool.slug}`}
                                            className="flex items-center justify-between rounded-xl px-3 py-2 hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-colors group"
                                        >
                                            <div>
                                                <p className="text-xs font-bold text-slate-900 group-hover:text-brand-600 transition-colors">{tool.name}</p>
                                                <p className="text-[10px] text-slate-400 capitalize">{tool.category}</p>
                                            </div>
                                            <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-brand-500 transition-colors" />
                                        </Link>
                                    ))}
                                </div>
                                <Link
                                    href="/tools"
                                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-brand-100 bg-brand-50 py-2 text-xs font-bold text-brand-700 hover:bg-brand-100 transition-colors"
                                >
                                    All 20 tools <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                            </section>

                            {/* Pro Upgrade CTA */}
                            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-indigo-700 p-6 text-white shadow-md">
                                <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
                                <div className="relative z-10">
                                    <Flame className="mb-3 h-6 w-6 text-brand-200" />
                                    <h3 className="mb-1.5 text-base font-bold">Go Pro</h3>
                                    <p className="mb-4 text-sm text-brand-100/80 leading-relaxed">
                                        Unlock real-time viral alerts, unlimited AI generations, and advanced trend analytics.
                                    </p>
                                    <Link
                                        href="/pricing"
                                        className="block w-full rounded-xl bg-white py-2.5 text-center text-sm font-bold text-brand-700 shadow-sm hover:bg-brand-50 transition-colors"
                                    >
                                        Upgrade Now
                                    </Link>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </main>
            <Footer />
        </div>
    )
}

function StatCard({
    icon,
    label,
    value,
    sub,
    color,
}: {
    icon: React.ReactNode
    label: string
    value: string
    sub: string
    color: string
}) {
    return (
        <div className={`rounded-2xl border border-white/10 bg-gradient-to-br ${color} p-4 backdrop-blur`}>
            <div className="mb-2 flex items-center gap-2 text-white/70">
                {icon}
                <span className="text-xs font-semibold uppercase tracking-wide">{label}</span>
            </div>
            <p className="text-3xl font-black text-white">{value}</p>
            <p className="mt-1 text-xs text-white/60">{sub}</p>
        </div>
    )
}
