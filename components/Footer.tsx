import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import BrandMark from '@/components/BrandMark'

const DISPLAY_FONT = { fontFamily: 'var(--font-vh-display), sans-serif' }
const MONO_FONT = { fontFamily: 'var(--font-vh-mono), monospace' }

export default function Footer() {
    const t = useTranslations('footer')
    const locale = useLocale()

    const cols = [
        {
            heading: t('platform'),
            links: [
                { href: `/${locale}/tools`, label: t('tools') },
                { href: `/${locale}/dashboard`, label: t('dashboard') },
            ],
        },
        {
            heading: t('more'),
            links: [
                { href: `/${locale}/pricing`, label: t('pricing') },
                { href: `/${locale}/tools`, label: t('tools') },
            ],
        },
        {
            heading: t('company'),
            links: [
                { href: `/${locale}/blog`, label: t('resources') },
                { href: `/${locale}/privacy`, label: t('privacy') },
                { href: `/${locale}/terms`, label: t('terms') },
            ],
        },
        {
            heading: t('contact_heading'),
            links: [{ href: 'mailto:hola@viralhighlight.com', label: t('contact'), external: true }],
        },
    ]

    return (
        <footer
            className="bg-[#1e1d1a] text-[#f1eee7]"
            style={{ fontFamily: 'var(--font-vh-body), sans-serif' }}
            role="contentinfo"
        >
            <div className="mx-auto max-w-[1380px] px-4 pb-5 pt-14 sm:px-6 lg:px-10">
                <div className="grid grid-cols-2 gap-8 pb-12 sm:grid-cols-5">
                    {/* Brand */}
                    <div className="col-span-2 sm:col-span-1">
                        <Link
                            href={`/${locale}`}
                            aria-label={t('home_link')}
                            className="flex items-center gap-2.5 transition-opacity hover:opacity-80"
                        >
                            <BrandMark className="h-7 w-auto" />
                            <span className="text-xl font-bold leading-none tracking-[-1.2px]" style={DISPLAY_FONT}>
                                viral<span className="font-normal">highlight</span>
                            </span>
                        </Link>
                        <p className="mt-4 text-[15px] font-medium leading-snug text-[#aaa69d]" style={DISPLAY_FONT}>
                            {t('tagline')}
                        </p>
                    </div>

                    {/* 4 link columns */}
                    {cols.map(col => (
                        <div key={col.heading}>
                            <p
                                className="mb-3 text-[10px] uppercase tracking-[0.1em] text-[#817d74]"
                                style={MONO_FONT}
                            >
                                {col.heading}
                            </p>
                            <ul className="flex flex-col gap-2.5">
                                {col.links.map(link => (
                                    <li key={link.href}>
                                        {'external' in link && link.external ? (
                                            <a
                                                href={link.href}
                                                className="text-xs transition-opacity hover:opacity-55"
                                            >
                                                {link.label}
                                            </a>
                                        ) : (
                                            <Link
                                                href={link.href}
                                                className="text-xs transition-opacity hover:opacity-55"
                                            >
                                                {link.label}
                                            </Link>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                <div
                    className="flex flex-wrap justify-between gap-x-5 gap-y-2 border-t border-[#45423c] pt-4 text-[10px] uppercase tracking-[0.06em] text-[#817d74]"
                    style={MONO_FONT}
                >
                    <p>
                        &copy; {new Date().getFullYear()} ViralHighlight. {t('rights')}
                    </p>
                    <p>
                        {t.rich('made_by', {
                            link: chunks => (
                                <a
                                    href="https://leoncarpe.com"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[#f1eee7] underline underline-offset-2 transition-colors hover:text-[#c8f451]"
                                >
                                    {chunks}
                                </a>
                            ),
                        })}
                    </p>
                </div>
            </div>
        </footer>
    )
}
