import Link from 'next/link'
import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'

export default function Footer() {
    const t = useTranslations('footer')
    const locale = useLocale()

    const allLinks = [
        { href: `/${locale}/tools`, label: t('tools') },
        { href: `/${locale}/dashboard/viral-radar`, label: 'Viral Radar' },
        { href: `/${locale}/dashboard/trend-discovery`, label: 'Trend Discovery' },
        { href: `/${locale}/viral-library`, label: 'Viral Library' },
        { href: `/${locale}/pricing`, label: t('pricing') },
        { href: `/${locale}/blog`, label: t('resources') },
        { href: `/${locale}/privacy`, label: t('privacy') },
        { href: `/${locale}/terms`, label: t('terms') },
        { href: 'mailto:hola@viralhighlight.com', label: t('contact'), external: true },
    ]

    return (
        <footer className="border-t border-zinc-200 bg-zinc-50" role="contentinfo">
            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">

                <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between sm:gap-6">

                    {/* Brand */}
                    <Link
                        href={`/${locale}`}
                        aria-label="ViralHighlight home"
                        className="flex shrink-0 items-end gap-1.5 transition-opacity hover:opacity-80"
                    >
                        <span className="text-base font-bold leading-none tracking-tight text-zinc-950">
                            Viral<span className="text-brand-600">Highlight</span>
                        </span>
                        <Image
                            src="/img/Logo.png"
                            alt=""
                            width={24}
                            height={24}
                            className="h-6 w-6 object-contain"
                            aria-hidden="true"
                        />
                    </Link>

                    {/* Links */}
                    <nav className="flex flex-wrap justify-center gap-x-5 gap-y-1.5" aria-label="Footer navigation">
                        {allLinks.map(link => (
                            'external' in link && link.external ? (
                                <a key={link.href} href={link.href} className="text-xs text-zinc-400 transition-colors hover:text-zinc-700">
                                    {link.label}
                                </a>
                            ) : (
                                <Link key={link.href} href={link.href} className="text-xs text-zinc-400 transition-colors hover:text-zinc-700">
                                    {link.label}
                                </Link>
                            )
                        ))}
                    </nav>

                    {/* Copyright + lang */}
                    <div className="flex shrink-0 items-center gap-3 text-xs text-zinc-400">
                        <Link href="/en" className="hover:text-zinc-700 transition-colors">EN</Link>
                        <span>·</span>
                        <Link href="/es" className="hover:text-zinc-700 transition-colors">ES</Link>
                        <span>·</span>
                        <span>&copy; {new Date().getFullYear()} ViralHighlight</span>
                    </div>

                </div>

            </div>
        </footer>
    )
}
