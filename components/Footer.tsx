import Link from 'next/link'
import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import { coreToolRegistry } from '@/lib/tools/registry'

export default function Footer() {
    const t = useTranslations('footer')
    const tTools = useTranslations('tools')
    const locale = useLocale()

    const tools = Object.values(coreToolRegistry)

    const companyLinks = [
        { href: `/${locale}/blog`, label: t('resources') },
        { href: `/${locale}/pricing`, label: t('pricing') },
        { href: `/${locale}/privacy`, label: t('privacy') },
        { href: `/${locale}/terms`, label: t('terms') },
        { href: 'mailto:hola@viralhighlight.com', label: t('contact'), external: true },
    ]

    const productLinks = [
        { href: `/${locale}/dashboard/viral-radar`, label: tTools('viral_video_analyzer.name' as any) || 'Viral Radar' },
        { href: `/${locale}/dashboard/trend-discovery`, label: tTools('viral_trend_detector.name' as any) || 'Trend Discovery' },
        { href: `/${locale}/dashboard/saved-inspiration`, label: tTools('viral-hook-generator_name' as any).split(' ')[0] + ' Viral' || 'Viral Library' },
        { href: `/${locale}/dashboard/comparison`, label: tTools('video_predictor.name' as any) || 'Comparison' },
    ]

    return (
        <footer className="border-t border-zinc-200 bg-zinc-50" role="contentinfo">
            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">

                {/* Top row */}
                <div className="grid gap-10 md:grid-cols-4">
                    {/* Brand */}
                    <div className="md:col-span-1">
                        <Link
                            href={`/${locale}`}
                            aria-label="ViralHighlight home"
                            className="flex items-center gap-2 transition-opacity hover:opacity-80"
                        >
                            <Image
                                src="/img/Logo.png"
                                alt=""
                                width={56}
                                height={56}
                                className="h-14 w-14 object-contain"
                                aria-hidden="true"
                            />
                            <span className="text-[30px] font-bold leading-none tracking-tight text-zinc-950">
                                Viral<span className="text-brand-600">Highlight</span>
                            </span>
                        </Link>
                        <p className="mt-3 text-sm text-zinc-400 leading-relaxed">
                            {t('tagline')}
                        </p>
                        <div className="mt-4 flex items-center gap-3">
                            <Link href="/en" className="text-xs font-medium text-zinc-400 hover:text-zinc-700 transition-colors">EN</Link>
                            <span className="text-zinc-300">·</span>
                            <Link href="/es" className="text-xs font-medium text-zinc-400 hover:text-zinc-700 transition-colors">ES</Link>
                        </div>
                    </div>

                    {/* Product links */}
                    <div>
                        <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-zinc-400">{t('platform')}</p>
                        <ul className="flex flex-col gap-2.5">
                            {productLinks.map(link => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="text-sm text-zinc-500 transition-colors hover:text-zinc-900"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Tools — first 8 */}
                    <div>
                        <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-zinc-400">{t('top_tools')}</p>
                        <ul className="flex flex-col gap-2.5">
                            {tools.slice(0, 8).map(tool => {
                                const translationKey = tool.nameKey.replace('tools.', '').replace('.name', '')
                                return (
                                    <li key={tool.slug}>
                                        <Link
                                            href={`/${locale}/tools/${tool.slug}`}
                                            className="text-sm text-zinc-500 transition-colors hover:text-zinc-900"
                                        >
                                            {tTools(`${translationKey}.name` as any)}
                                        </Link>
                                    </li>
                                )
                            })}
                        </ul>
                    </div>

                    {/* Company */}
                    <div>
                        <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-zinc-400">{t('company')}</p>
                        <ul className="flex flex-col gap-2.5">
                            {companyLinks.map(link => (
                                <li key={link.href}>
                                    {'external' in link && link.external ? (
                                        <a
                                            href={link.href}
                                            className="text-sm text-zinc-500 transition-colors hover:text-zinc-900"
                                        >
                                            {link.label}
                                        </a>
                                    ) : (
                                        <Link
                                            href={link.href}
                                            className="text-sm text-zinc-500 transition-colors hover:text-zinc-900"
                                        >
                                            {link.label}
                                        </Link>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Divider */}
                <div className="mt-10 h-px w-full bg-zinc-200" />

                {/* Bottom row */}
                <div className="mt-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
                    <p className="text-xs text-zinc-400">
                        &copy; {new Date().getFullYear()} ViralHighlight. {t('rights')}
                    </p>
                    <div className="flex flex-wrap items-center gap-4">
                        {tools.slice(8).map(tool => {
                            const translationKey = tool.nameKey.replace('tools.', '').replace('.name', '')
                            return (
                                <Link
                                    key={tool.slug}
                                    href={`/${locale}/tools/${tool.slug}`}
                                    className="text-xs text-zinc-400 transition-colors hover:text-zinc-600"
                                >
                                    {tTools(`${translationKey}.name` as any)}
                                </Link>
                            )
                        })}
                    </div>
                </div>

            </div>
        </footer>
    )
}
