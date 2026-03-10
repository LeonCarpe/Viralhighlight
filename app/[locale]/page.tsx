import { useTranslations, useLocale } from 'next-intl'
import { getTranslations } from 'next-intl/server'
import { Metadata } from 'next'
import Link from 'next/link'
import { getToolUrl } from '@/lib/utils'
import { coreToolRegistry } from '@/lib/tools/registry'
import {
    ArrowRight, Sparkles, TrendingUp, Zap,
    CheckCircle, Eye, Flame
} from 'lucide-react'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { ToolIcon } from '@/components/tools/ToolIcon'
import ToolsCarousel, { type CarouselTool } from '@/components/ToolsCarousel'
import DiagonalLines from '@/components/DiagonalLines'

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://viralhighlight.com'

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
    const t = await getTranslations({ locale, namespace: 'hero' })

    const title = `ViralHighlight — AI Tools for Social Media Creators`
    const description = t('subtitle')

    return {
        title,
        description,
        alternates: {
            canonical: `${BASE_URL}/${locale}`,
            languages: { en: `${BASE_URL}/en`, es: `${BASE_URL}/es` },
        },
        openGraph: {
            title,
            description,
            url: `${BASE_URL}/${locale}`,
        },
    }
}

const platforms = ['TikTok', 'Instagram', 'YouTube', 'Twitter / X', 'LinkedIn', 'Pinterest']

const stats = [
    { value: '20+', label: 'AI-powered tools' },
    { value: '<3s', label: 'Generation time' },
    { value: '10', label: 'Platforms supported' },
    { value: '100%', label: 'Free to start' },
]

const featurePillars = [
    {
        icon: <Eye className="h-5 w-5 text-brand-600" />,
        title: 'Viral Radar',
        desc: 'Track any creator on TikTok, Instagram, YouTube, and Twitter. Get notified the moment a post goes viral so you can ride the wave.',
        color: 'bg-brand-50',
        href: '/dashboard/viral-radar',
    },
    {
        icon: <TrendingUp className="h-5 w-5 text-violet-600" />,
        title: 'Trend Discovery',
        desc: "Our AI scans thousands of posts per day to surface the formats, hooks, and topics that are growing before they peak. Stay ahead.",
        color: 'bg-violet-50',
        href: '/dashboard/trend-discovery',
    },
    {
        icon: <Sparkles className="h-5 w-5 text-amber-600" />,
        title: '20 AI Content Tools',
        desc: 'Hook generators, caption writers, script builders, hashtag pickers, and more. Every tool built specifically for social media.',
        color: 'bg-amber-50',
        href: '/tools',
    },
]

const pricingFeatures = {
    free: [
        '5 core AI tools unlimited',
        'Hook, caption, hashtag generators',
        'Video ideas & title generator',
        'Character counter & bio generator',
        'English & Spanish support',
    ],
    pro: [
        'All 20 AI tools unlimited',
        'Viral Radar — track 25 accounts',
        'Trend Discovery Engine',
        'Viral Radar — real-time alerts',
        'Saved Inspiration Library',
        'Competitor & video analyzer',
        'Video success predictor',
        'Priority support',
    ],
}

export default function HomePage() {
    const t = useTranslations()
    const locale = useLocale()

    const tools = Object.values(coreToolRegistry)

    const carouselTools: CarouselTool[] = tools.map(tool => {
        const nameKey = tool.nameKey.replace('tools.', '').replace('.name', '')
        const descKey = tool.descriptionKey.replace('tools.', '').replace('.description', '')
        return {
            slug: tool.slug,
            name: t(`tools.${nameKey}.name` as any),
            description: t(`tools.${descKey}.description` as any),
            icon: tool.icon,
            color: tool.color,
            href: `/${locale}/tools/${tool.slug}`,
            isPremium: tool.isPremium,
        }
    })

    return (
        <div className="min-h-screen bg-white">
            <Navbar />

            <main id="main-content">

                {/* ══════════════════════════════════════
                    HERO
                ══════════════════════════════════════ */}
                <section className="relative overflow-hidden bg-zinc-950 px-4 pb-32 pt-24 sm:px-6">
                    {/* Grid pattern */}
                    <div
                        className="absolute inset-0 opacity-100"
                        style={{
                            backgroundImage: 'linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)',
                            backgroundSize: '64px 64px',
                        }}
                    />

                    {/* Gradient orbs */}
                    <div className="pointer-events-none absolute -left-80 -top-80 h-[700px] w-[700px] rounded-full bg-brand-600/10 blur-3xl" />
                    <div className="pointer-events-none absolute -right-80 top-20 h-[600px] w-[600px] rounded-full bg-accent-500/8 blur-3xl" />
                    <div className="pointer-events-none absolute left-1/2 top-0 h-px w-[600px] -translate-x-1/2 bg-gradient-to-r from-transparent via-brand-500/30 to-transparent" />

                    <DiagonalLines />

                    <div className="relative mx-auto max-w-5xl">
                        <div className="text-center">
                            {/* Announcement badge */}
                            <div className="mb-8 inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white/70 backdrop-blur-sm">
                                <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-400">
                                    <span className="absolute h-1.5 w-1.5 animate-ping rounded-full bg-emerald-400 opacity-75" />
                                </span>
                                {t('home.announcement')}
                            </div>


                            {/* Headline */}
                            <h1 className="text-5xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-[72px]" style={{ lineHeight: '1.06' }}>
                                {t('hero.title')}{' '}
                                <br className="hidden sm:block" />
                                <span className="bg-gradient-to-r from-brand-400 via-accent-400 to-brand-300 bg-clip-text text-transparent">
                                    {t('hero.title_highlight')}
                                </span>
                            </h1>

                            {/* Subtitle */}
                            <p className="mx-auto mt-7 max-w-2xl text-xl text-white/55 leading-relaxed">
                                {t('hero.subtitle')}
                            </p>

                            {/* CTAs */}
                            <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
                                <Link
                                    href={`/${locale}/tools`}
                                    className="group btn-primary-lg"
                                >
                                    {t('hero.cta_primary')}
                                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                                </Link>
                                <Link
                                    href={`/${locale}/pricing`}
                                    className="btn-outline-white"
                                >
                                    {t('home.see_pricing')}
                                </Link>
                            </div>

                            <p className="mt-4 text-sm text-white/35">{t('hero.no_credit_card')}</p>

                            {/* Platform tags */}
                            <div className="mt-12 flex flex-wrap items-center justify-center gap-2">
                                <span className="text-xs font-medium uppercase tracking-widest text-white/30">{t('home.works_for')}</span>
                                {platforms.map(p => (
                                    <span
                                        key={p}
                                        className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-white/60"
                                    >
                                        {p}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Tools carousel — dark */}
                    <div className="mt-16 pb-2">
                        <ToolsCarousel tools={carouselTools} dark />
                    </div>
                </section>

                {/* ══════════════════════════════════════
                    STATS BAR
                ══════════════════════════════════════ */}
                <section className="border-b border-zinc-100 bg-white">
                    <div className="mx-auto max-w-5xl px-4 sm:px-6">
                        <div className="grid grid-cols-2 divide-x divide-zinc-100 sm:grid-cols-4">
                            <div className="py-8 text-center px-4">
                                <div className="text-2xl font-extrabold tracking-tight text-zinc-950">20+</div>
                                <div className="mt-1 text-sm text-zinc-400">{t('stats_bar.ai_tools')}</div>
                            </div>
                            <div className="py-8 text-center px-4">
                                <div className="text-2xl font-extrabold tracking-tight text-zinc-950">&lt;3s</div>
                                <div className="mt-1 text-sm text-zinc-400">{t('stats_bar.gen_time')}</div>
                            </div>
                            <div className="py-8 text-center px-4">
                                <div className="text-2xl font-extrabold tracking-tight text-zinc-950">10</div>
                                <div className="mt-1 text-sm text-zinc-400">{t('stats_bar.platforms')}</div>
                            </div>
                            <div className="py-8 text-center px-4">
                                <div className="text-2xl font-extrabold tracking-tight text-zinc-950">100%</div>
                                <div className="mt-1 text-sm text-zinc-400">{t('stats_bar.free')}</div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ══════════════════════════════════════
                    FEATURE PILLARS
                ══════════════════════════════════════ */}
                <section className="section">
                    <div className="container-lg">
                        <div className="section-header">
                            <p className="section-label">{t('home.features_label')}</p>
                            <h2 className="section-title">{t('home.features_title')}</h2>
                            <p className="section-subtitle">
                                {t('home.features_description')}
                            </p>
                        </div>

                        <div className="grid gap-6 md:grid-cols-3">
                            <Link
                                href={`/${locale}/dashboard/viral-radar`}
                                className="card-interactive group flex flex-col p-7"
                            >
                                <div className={`mb-5 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50`}>
                                    <Eye className="h-5 w-5 text-brand-600" />
                                </div>
                                <h3 className="heading-md text-zinc-950">{t('viral_radar.title')}</h3>
                                <p className="mt-3 body-sm flex-1">{t('viral_radar.description')}</p>
                                <div className="mt-6 flex items-center gap-1.5 text-sm font-semibold text-brand-600 opacity-0 transition-opacity group-hover:opacity-100">
                                    {t('home.explore_feature')}
                                    <ArrowRight className="h-3.5 w-3.5" />
                                </div>
                            </Link>

                            <Link
                                href={`/${locale}/dashboard/trend-discovery`}
                                className="card-interactive group flex flex-col p-7"
                            >
                                <div className={`mb-5 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50`}>
                                    <TrendingUp className="h-5 w-5 text-violet-600" />
                                </div>
                                <h3 className="heading-md text-zinc-950">{t('trend_discovery.title')}</h3>
                                <p className="mt-3 body-sm flex-1">{t('trend_discovery.subtitle')}</p>
                                <div className="mt-6 flex items-center gap-1.5 text-sm font-semibold text-brand-600 opacity-0 transition-opacity group-hover:opacity-100">
                                    {t('home.explore_feature')}
                                    <ArrowRight className="h-3.5 w-3.5" />
                                </div>
                            </Link>

                            <Link
                                href={`/${locale}/tools`}
                                className="card-interactive group flex flex-col p-7"
                            >
                                <div className={`mb-5 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50`}>
                                    <Sparkles className="h-5 w-5 text-amber-600" />
                                </div>
                                <h3 className="heading-md text-zinc-950">{t('tools_section_home.title')}</h3>
                                <p className="mt-3 body-sm flex-1">{t('tools_section_home.description')}</p>
                                <div className="mt-6 flex items-center gap-1.5 text-sm font-semibold text-brand-600 opacity-0 transition-opacity group-hover:opacity-100">
                                    {t('home.explore_feature')}
                                    <ArrowRight className="h-3.5 w-3.5" />
                                </div>
                            </Link>
                        </div>
                    </div>
                </section>

                {/* ══════════════════════════════════════
                    VIRAL RADAR SPOTLIGHT
                ══════════════════════════════════════ */}
                <section className="section bg-zinc-50">
                    <div className="container-lg">
                        <div className="grid items-center gap-16 lg:grid-cols-2">
                            {/* Text */}
                            <div>
                                <p className="section-label">Viral Radar</p>
                                <h2 className="heading-xl text-zinc-950">
                                    {t('viral_radar.spotlight_title')}
                                </h2>
                                <p className="mt-5 body-lg">
                                    {t('viral_radar.spotlight_description')}
                                </p>
                                <ul className="mt-8 flex flex-col gap-3">
                                    {[
                                        t('viral_radar.feature1'),
                                        t('viral_radar.feature2'),
                                        t('viral_radar.feature3'),
                                        t('viral_radar.feature4'),
                                    ].map(item => (
                                        <li key={item} className="flex items-start gap-3 text-sm text-zinc-600">
                                            <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                                <div className="mt-8">
                                    <Link href={`/${locale}/dashboard/viral-radar`} className="btn-primary">
                                        {t('viral_radar.try_button')}
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                </div>
                            </div>

                            {/* Product mockup */}
                            <div className="mockup-window">
                                <div className="mockup-titlebar">
                                    <span className="mockup-dot bg-red-400" />
                                    <span className="mockup-dot bg-yellow-400" />
                                    <span className="mockup-dot bg-green-400" />
                                    <span className="ml-3 text-xs text-zinc-400 font-medium">{t('viral_radar.mockup_title')}</span>
                                </div>
                                <div className="p-5 space-y-3 bg-white">
                                    {/* Account rows */}
                                    {[
                                        { name: 'marketing.tips', platform: 'TikTok', followers: '2.4M', score: 94, color: 'bg-emerald-500' },
                                        { name: 'growthlab.io', platform: 'Instagram', followers: '890K', score: 78, color: 'bg-brand-500' },
                                        { name: 'ContentPro', platform: 'YouTube', followers: '1.1M', score: 61, color: 'bg-amber-500' },
                                    ].map(acc => (
                                        <div key={acc.name} className="flex items-center gap-3 rounded-xl border border-zinc-100 bg-white p-3.5 shadow-xs">
                                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-100 text-xs font-bold text-zinc-600 shrink-0">
                                                {acc.name[0].toUpperCase()}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-semibold text-zinc-900 truncate">@{acc.name}</p>
                                                <p className="text-xs text-zinc-400">{acc.platform} · {acc.followers}</p>
                                            </div>
                                            <div className="flex items-center gap-2 shrink-0">
                                                <div className="h-1.5 w-16 overflow-hidden rounded-full bg-zinc-100">
                                                    <div className={`h-full ${acc.color} rounded-full`} style={{ width: `${acc.score}%` }} />
                                                </div>
                                                <span className="text-xs font-bold text-zinc-700">{acc.score}</span>
                                            </div>
                                        </div>
                                    ))}
                                    {/* Viral alert */}
                                    <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5">
                                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 shrink-0">
                                            <Flame className="h-4 w-4 text-emerald-600" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-zinc-900">{t('viral_radar.alert_prefix')}marketing.tips</p>
                                            <p className="text-xs text-zinc-500 mt-0.5">{t('viral_radar.alert_desc')}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ══════════════════════════════════════
                    TOOLS GRID
                ══════════════════════════════════════ */}
                <section className="section">
                    <div className="container-xl">
                        <div className="section-header">
                            <p className="section-label">{t('tools_section_home.label')}</p>
                            <h2 className="section-title">{t('tools_section_home.title')}</h2>
                            <p className="section-subtitle">
                                {t('tools_section_home.description')}
                            </p>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                            {tools.map(tool => {
                                const nameKey = tool.nameKey.replace('tools.', '').replace('.name', '')
                                const descKey = tool.descriptionKey.replace('tools.', '').replace('.description', '')
                                return (
                                    <Link
                                        key={tool.slug}
                                        href={getToolUrl(locale, tool.slug)}
                                        className="card-interactive group flex flex-col gap-3 p-5"
                                    >
                                        <div className="flex items-start justify-between">
                                            <div className={`inline-flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br ${tool.color || 'from-indigo-500 to-violet-500'} text-white shadow-soft`}>
                                                <ToolIcon iconRef={tool.icon} size={16} className="opacity-90" />
                                            </div>
                                            {tool.isPremium && (
                                                <span className="badge-premium text-[10px]">Pro</span>
                                            )}
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-semibold text-zinc-900 group-hover:text-brand-700 transition-colors">
                                                {t(`tools.${nameKey}.name` as any)}
                                            </h3>
                                            <p className="mt-1 text-xs text-zinc-400 leading-relaxed line-clamp-2">
                                                {t(`tools.${descKey}.description` as any)}
                                            </p>
                                        </div>
                                        <div className="mt-auto flex items-center gap-1 text-xs font-semibold text-brand-600 opacity-0 transition-all group-hover:opacity-100">
                                            {t('tools_section_home.open_tool')}
                                            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                                        </div>
                                    </Link>
                                )
                            })}
                        </div>

                        <div className="mt-10 text-center">
                            <Link href={`/${locale}/tools`} className="btn-secondary">
                                {t('tools_section_home.view_all')}
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                    </div>
                </section>

                {/* ══════════════════════════════════════
                    TREND DISCOVERY SECTION
                ══════════════════════════════════════ */}
                <section className="section bg-zinc-50">
                    <div className="container-lg">
                        <div className="grid items-center gap-16 lg:grid-cols-2">
                            {/* Product mockup — left side */}
                            <div className="order-2 lg:order-1 mockup-window">
                                <div className="mockup-titlebar">
                                    <span className="mockup-dot bg-red-400" />
                                    <span className="mockup-dot bg-yellow-400" />
                                    <span className="mockup-dot bg-green-400" />
                                    <span className="ml-3 text-xs text-zinc-400 font-medium">{t('trend_discovery_home.mockup_title')}</span>
                                </div>
                                <div className="p-5 space-y-3 bg-white">
                                    {/* Trend score header */}
                                    <div className="flex items-center justify-between mb-1">
                                        <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">{t('trend_discovery_home.trending_now')}</p>
                                        <span className="badge-success text-[10px]">{t('trend_discovery_home.live_status')}</span>
                                    </div>
                                    {/* Trend cards */}
                                    {[
                                        { topic: 'Day-in-my-life content', score: 97, growth: '+312%', category: 'Format' },
                                        { topic: 'Storytime hooks', score: 89, growth: '+178%', category: 'Hook style' },
                                        { topic: 'POV: creator lifestyle', score: 82, growth: '+145%', category: 'Topic' },
                                        { topic: '#SmallBusiness reveals', score: 74, growth: '+98%', category: 'Niche' },
                                    ].map((trend, i) => (
                                        <div key={trend.topic} className="flex items-center gap-3 rounded-xl border border-zinc-100 bg-white p-3 shadow-xs">
                                            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-xs font-bold text-brand-700 shrink-0">
                                                {i + 1}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-semibold text-zinc-900 truncate">{trend.topic}</p>
                                                <p className="text-xs text-zinc-400">{trend.category}</p>
                                            </div>
                                            <div className="text-right shrink-0">
                                                <p className="text-xs font-bold text-emerald-600">{trend.growth}</p>
                                                <p className="text-xs text-zinc-400">score {trend.score}</p>
                                            </div>
                                        </div>
                                    ))}
                                    {/* AI insight */}
                                    <div className="flex items-start gap-3 rounded-xl border border-brand-100 bg-brand-50 p-3.5">
                                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 shrink-0">
                                            <Sparkles className="h-4 w-4 text-brand-600" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-zinc-900">{t('trend_discovery_home.ai_insight_label')}</p>
                                            <p className="text-xs text-zinc-500 mt-0.5">{t('trend_discovery_home.ai_insight_desc')}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Text — right side */}
                            <div className="order-1 lg:order-2">
                                <p className="section-label">{t('trend_discovery.title')}</p>
                                <h2 className="heading-xl text-zinc-950">
                                    {t('trend_discovery_home.section_title')}
                                </h2>
                                <p className="mt-5 body-lg">
                                    {t('trend_discovery_home.section_description')}
                                </p>
                                <ul className="mt-8 flex flex-col gap-3">
                                    {[
                                        t('trend_discovery_home.feature1'),
                                        t('trend_discovery_home.feature2'),
                                        t('trend_discovery_home.feature3'),
                                        t('trend_discovery_home.feature4'),
                                    ].map(item => (
                                        <li key={item} className="flex items-start gap-3 text-sm text-zinc-600">
                                            <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-violet-500" />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                                <div className="mt-8">
                                    <Link href={`/${locale}/dashboard/trend-discovery`} className="btn-primary">
                                        {t('trend_discovery_home.try_button')}
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ══════════════════════════════════════
                    VIRAL LIBRARY SECTION
                ══════════════════════════════════════ */}
                <section className="section">
                    <div className="container-lg">
                        <div className="grid items-center gap-16 lg:grid-cols-2">
                            {/* Text */}
                            <div>
                                <p className="section-label">{t('nav.viral_library')}</p>
                                <h2 className="heading-xl text-zinc-950">
                                    {t('saved_inspiration_home.section_title')}
                                </h2>
                                <p className="mt-5 body-lg">
                                    {t('saved_inspiration_home.section_description')}
                                </p>
                                <ul className="mt-8 flex flex-col gap-3">
                                    {[
                                        t('saved_inspiration_home.feature1'),
                                        t('saved_inspiration_home.feature2'),
                                        t('saved_inspiration_home.feature3'),
                                        t('saved_inspiration_home.feature4'),
                                    ].map(item => (
                                        <li key={item} className="flex items-start gap-3 text-sm text-zinc-600">
                                            <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                                <div className="mt-8">
                                    <Link href={`/${locale}/dashboard/saved-inspiration`} className="btn-primary">
                                        {t('saved_inspiration_home.explore_button')}
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                </div>
                            </div>

                            {/* Mini library mockup */}
                            <div className="mockup-window">
                                <div className="mockup-titlebar">
                                    <span className="mockup-dot bg-red-400" />
                                    <span className="mockup-dot bg-yellow-400" />
                                    <span className="mockup-dot bg-green-400" />
                                    <span className="ml-3 text-xs text-zinc-400 font-medium">{t('saved_inspiration_home.mockup_title')}</span>
                                </div>
                                <div className="p-5 bg-white">
                                    {/* Filter chips */}
                                    <div className="flex gap-2 mb-4">
                                        <span className="badge-brand text-[11px] py-1">{t('platforms.all')}</span>
                                        <span className="badge-default text-[11px] py-1">{t('platforms.tiktok')}</span>
                                        <span className="badge-default text-[11px] py-1">{t('library_categories.hooks.title')}</span>
                                        <span className="badge-default text-[11px] py-1">{t('library_categories.structures.title')}</span>
                                    </div>
                                    {/* Saved cards */}
                                    <div className="grid grid-cols-2 gap-2.5">
                                        {[
                                            { type: 'Hook', platform: 'TikTok', preview: '"POV: you asked me how I..."', saved: '2h ago' },
                                            { type: 'Script', platform: 'Instagram', preview: 'The 30-60-90 storytelling format', saved: '1d ago' },
                                            { type: 'Idea', platform: 'YouTube', preview: 'Reaction videos with original take', saved: '3d ago' },
                                            { type: 'Caption', platform: 'TikTok', preview: '"This is what nobody tells you about..."', saved: '5d ago' },
                                        ].map(item => (
                                            <div key={item.preview} className="rounded-xl border border-zinc-100 bg-zinc-50 p-3">
                                                <div className="flex items-center justify-between mb-2">
                                                    <span className="badge-default text-[10px]">{item.type}</span>
                                                    <span className="text-[10px] text-zinc-400">{item.saved}</span>
                                                </div>
                                                <p className="text-xs text-zinc-700 leading-relaxed line-clamp-2">{item.preview}</p>
                                                <p className="text-[10px] text-zinc-400 mt-1.5">{item.platform}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ══════════════════════════════════════
                    SOCIAL PROOF / WHY SECTION
                ══════════════════════════════════════ */}
                <section className="section bg-zinc-50">
                    <div className="container-lg">
                        <div className="section-header">
                            <p className="section-label">Why creators choose us</p>
                            <h2 className="section-title">{t('why_section.title')}</h2>
                        </div>
                        <div className="grid gap-5 md:grid-cols-3">
                            {[
                                {
                                    icon: <Zap className="h-5 w-5 text-brand-600" />,
                                    bg: 'bg-brand-50',
                                    title: t('why_section.fast_title'),
                                    desc: t('why_section.fast_desc'),
                                },
                                {
                                    icon: <TrendingUp className="h-5 w-5 text-violet-600" />,
                                    bg: 'bg-violet-50',
                                    title: t('why_section.viral_title'),
                                    desc: t('why_section.viral_desc'),
                                },
                                {
                                    icon: <Sparkles className="h-5 w-5 text-amber-600" />,
                                    bg: 'bg-amber-50',
                                    title: t('why_section.free_title'),
                                    desc: t('why_section.free_desc'),
                                },
                            ].map(item => (
                                <div key={item.title} className="card-p flex flex-col items-start">
                                    <div className={`mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl ${item.bg}`}>
                                        {item.icon}
                                    </div>
                                    <h3 className="heading-sm text-zinc-950">{item.title}</h3>
                                    <p className="mt-2.5 body-sm">{item.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ══════════════════════════════════════
                    PRICING PREVIEW
                ══════════════════════════════════════ */}
                <section className="section">
                    <div className="container-md">
                        <div className="section-header">
                            <p className="section-label">{t('pricing_home.label')}</p>
                            <h2 className="section-title">{t('pricing_home.title')}</h2>
                            <p className="section-subtitle">
                                {t('pricing_home.description')}
                            </p>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                            {/* Free */}
                            <div className="card-p flex flex-col">
                                <div className="mb-6">
                                    <p className="text-sm font-semibold uppercase tracking-widest text-zinc-400">{t('pricing.free_name')}</p>
                                    <p className="mt-2 text-4xl font-extrabold tracking-tight text-zinc-950">$0</p>
                                    <p className="mt-1 text-sm text-zinc-400">{t('pricing_home.forever')}</p>
                                </div>
                                <ul className="flex flex-col gap-2.5 flex-1">
                                    {pricingFeatures.free.map(f => (
                                        <li key={f} className="flex items-start gap-2.5 text-sm text-zinc-600">
                                            <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
                                            {f}
                                        </li>
                                    ))}
                                </ul>
                                <Link href={`/${locale}/signup`} className="btn-secondary-lg mt-8 w-full justify-center">
                                    {t('pricing.cta_free')}
                                </Link>
                            </div>

                            {/* Pro */}
                            <div className="relative flex flex-col rounded-xl border border-brand-200 bg-brand-600 p-7 text-white shadow-brand-lg overflow-hidden">
                                <div className="pointer-events-none absolute right-0 top-0 h-64 w-64 rounded-full bg-accent-500/20 blur-3xl translate-x-1/3 -translate-y-1/3" />
                                <div className="relative mb-6">
                                    <div className="flex items-center gap-2">
                                        <p className="text-sm font-semibold uppercase tracking-widest text-brand-200">Pro</p>
                                        <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold text-white">{t('pricing_home.most_popular')}</span>
                                    </div>
                                    <p className="mt-2 text-4xl font-extrabold tracking-tight">$12.99</p>
                                    <p className="mt-1 text-sm text-brand-200">{t('pricing_home.per_month')}</p>
                                </div>
                                <ul className="relative flex flex-col gap-2.5 flex-1">
                                    {pricingFeatures.pro.map(f => (
                                        <li key={f} className="flex items-start gap-2.5 text-sm text-brand-100">
                                            <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" />
                                            {f}
                                        </li>
                                    ))}
                                </ul>
                                <Link
                                    href={`/${locale}/pricing`}
                                    className="relative mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-white px-7 py-3.5 text-base font-bold text-brand-700 shadow-medium transition-all hover:bg-brand-50 hover:-translate-y-px"
                                >
                                    {t('pricing_home.cta_pro_trial')}
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </div>
                        </div>

                        <p className="mt-6 text-center text-sm text-zinc-400">
                            {t('pricing_home.annual_benefit')}{' '}
                            <Link href={`/${locale}/pricing`} className="font-medium text-brand-600 hover:underline">
                                {t('pricing_home.view_all_plans')}
                            </Link>
                        </p>
                    </div>
                </section>

                {/* ══════════════════════════════════════
                    BOTTOM CTA
                ══════════════════════════════════════ */}
                <section className="relative overflow-hidden bg-zinc-950 px-4 py-24 sm:px-6 text-center">
                    {/* Grid */}
                    <div
                        className="absolute inset-0"
                        style={{
                            backgroundImage: 'linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)',
                            backgroundSize: '64px 64px',
                        }}
                    />
                    <DiagonalLines />
                    <div className="pointer-events-none absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-600/10 blur-3xl" />

                    <div className="relative mx-auto max-w-2xl">
                        <h2 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl" style={{ lineHeight: '1.1' }}>
                            {t('cta_section.title')}
                        </h2>
                        <p className="mt-5 text-lg text-white/50">
                            {t('cta_section.subtitle')}
                        </p>
                        <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
                            <Link href={`/${locale}/tools`} className="group btn-primary-lg">
                                {t('hero.cta_primary')}
                                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                            </Link>
                            <Link href={`/${locale}/pricing`} className="btn-outline-white">
                                {t('pricing_home.view_pricing')}
                            </Link>
                        </div>
                        <p className="mt-5 text-sm text-white/30">{t('hero.no_credit_card')}</p>
                    </div>
                </section>

            </main>

            <Footer />
        </div >
    )
}
