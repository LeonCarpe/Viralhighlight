import Link from 'next/link'
import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'

export default function Footer() {
    const t = useTranslations('footer')
    const locale = useLocale()

    const platformLinks = [
        { href: `/${locale}/tools`, label: t('tools') },
        { href: `/${locale}/dashboard/viral-radar`, label: 'Viral Radar' },
        { href: `/${locale}/dashboard/trend-discovery`, label: 'Trend Discovery' },
        { href: `/${locale}/viral-library`, label: 'Viral Library' },
        { href: `/${locale}/dashboard`, label: 'Dashboard' },
    ]

    const companyLinks = [
        { href: `/${locale}/pricing`, label: t('pricing') },
        { href: `/${locale}/blog`, label: t('resources') },
        { href: `/${locale}/privacy`, label: t('privacy') },
        { href: `/${locale}/terms`, label: t('terms') },
        { href: 'mailto:hola@viralhighlight.com', label: t('contact'), external: true },
    ]

    return (
        <footer className="border-t border-zinc-200 bg-zinc-50" role="contentinfo">
            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">

                {/* Top row */}
                <div className="grid gap-10 md:grid-cols-4">

                    {/* Brand — 2 cols wide */}
                    <div className="md:col-span-2">
                        <Link
                            href={`/${locale}`}
                            aria-label="ViralHighlight home"
                            className="flex items-end gap-2.5 transition-opacity hover:opacity-80"
                        >
                            <span className="text-[30px] font-bold leading-none tracking-tight text-zinc-950">
                                Viral<span className="text-brand-600">Highlight</span>
                            </span>
                            <Image
                                src="/img/Logo.png"
                                alt=""
                                width={56}
                                height={56}
                                className="h-14 w-14 object-contain"
                                aria-hidden="true"
                            />
                        </Link>
                        <p className="mt-3 max-w-xs text-sm text-zinc-400 leading-relaxed">
                            {t('tagline')}
                        </p>
                        <div className="mt-4 flex items-center gap-3">
                            <Link href="/en" className="text-xs font-medium text-zinc-400 hover:text-zinc-700 transition-colors">EN</Link>
                            <span className="text-zinc-300">·</span>
                            <Link href="/es" className="text-xs font-medium text-zinc-400 hover:text-zinc-700 transition-colors">ES</Link>
                        </div>
                    </div>

                    {/* Platform links */}
                    <div>
                        <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-zinc-400">{t('platform')}</p>
                        <ul className="flex flex-col gap-2.5">
                            {platformLinks.map(link => (
                                <li key={link.href}>
                                    <Link href={link.href} className="text-sm text-zinc-500 transition-colors hover:text-zinc-900">
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Company */}
                    <div>
                        <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-zinc-400">{t('company')}</p>
                        <ul className="flex flex-col gap-2.5">
                            {companyLinks.map(link => (
                                <li key={link.href}>
                                    {'external' in link && link.external ? (
                                        <a href={link.href} className="text-sm text-zinc-500 transition-colors hover:text-zinc-900">
                                            {link.label}
                                        </a>
                                    ) : (
                                        <Link href={link.href} className="text-sm text-zinc-500 transition-colors hover:text-zinc-900">
                                            {link.label}
                                        </Link>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Divider + bottom */}
                <div className="mt-10 h-px w-full bg-zinc-200" />
                <div className="mt-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
                    <p className="text-xs text-zinc-400">
                        &copy; {new Date().getFullYear()} ViralHighlight. {t('rights')}
                    </p>
                    <div className="flex items-center gap-4">
                        <Link href={`/${locale}/privacy`} className="text-xs text-zinc-400 hover:text-zinc-600 transition-colors">{t('privacy')}</Link>
                        <Link href={`/${locale}/terms`} className="text-xs text-zinc-400 hover:text-zinc-600 transition-colors">{t('terms')}</Link>
                    </div>
                </div>

            </div>
        </footer>
    )
}
