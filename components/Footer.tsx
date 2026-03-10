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
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">

                {/* Main row */}
                <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">

                    {/* Brand */}
                    <Link
                        href={`/${locale}`}
                        aria-label="ViralHighlight home"
                        className="flex shrink-0 items-end gap-2 transition-opacity hover:opacity-80"
                    >
                        <span className="text-xl font-bold leading-none tracking-tight text-zinc-950">
                            Viral<span className="text-brand-600">Highlight</span>
                        </span>
                        <Image
                            src="/img/Logo.png"
                            alt=""
                            width={32}
                            height={32}
                            className="h-8 w-8 object-contain"
                            aria-hidden="true"
                        />
                    </Link>

                    {/* Links — two groups side by side */}
                    <div className="flex gap-10">
                        <div>
                            <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-zinc-400">{t('platform')}</p>
                            <ul className="flex flex-col gap-1.5">
                                {platformLinks.map(link => (
                                    <li key={link.href}>
                                        <Link href={link.href} className="text-xs text-zinc-500 transition-colors hover:text-zinc-900">
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div>
                            <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-zinc-400">{t('company')}</p>
                            <ul className="flex flex-col gap-1.5">
                                {companyLinks.map(link => (
                                    <li key={link.href}>
                                        {'external' in link && link.external ? (
                                            <a href={link.href} className="text-xs text-zinc-500 transition-colors hover:text-zinc-900">
                                                {link.label}
                                            </a>
                                        ) : (
                                            <Link href={link.href} className="text-xs text-zinc-500 transition-colors hover:text-zinc-900">
                                                {link.label}
                                            </Link>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                </div>

                {/* Bottom bar */}
                <div className="mt-6 flex items-center justify-between border-t border-zinc-200 pt-4">
                    <p className="text-xs text-zinc-400">&copy; {new Date().getFullYear()} ViralHighlight. {t('rights')}</p>
                    <div className="flex items-center gap-3 text-xs text-zinc-400">
                        <Link href="/en" className="hover:text-zinc-700 transition-colors">EN</Link>
                        <span>·</span>
                        <Link href="/es" className="hover:text-zinc-700 transition-colors">ES</Link>
                    </div>
                </div>

            </div>
        </footer>
    )
}
