import Link from 'next/link'
import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'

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
            className="border-t border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950"
            role="contentinfo"
        >
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
                <div className="grid grid-cols-2 gap-6 sm:grid-cols-5">
                    {/* Brand */}
                    <div className="col-span-2 sm:col-span-1">
                        <Link
                            href={`/${locale}`}
                            aria-label={t('home_link')}
                            className="flex items-end gap-1.5 transition-opacity hover:opacity-80"
                        >
                            <span className="text-base font-bold leading-none tracking-tight text-zinc-950 dark:text-zinc-50">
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
                        <p className="mt-2 text-[11px] text-zinc-600 leading-relaxed">{t('tagline')}</p>
                    </div>

                    {/* 4 link columns */}
                    {cols.map(col => (
                        <div key={col.heading}>
                            <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-zinc-600">
                                {col.heading}
                            </p>
                            <ul className="flex flex-col gap-1.5">
                                {col.links.map(link => (
                                    <li key={link.href}>
                                        {'external' in link && link.external ? (
                                            <a
                                                href={link.href}
                                                className="text-xs text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-600 dark:hover:text-zinc-200"
                                            >
                                                {link.label}
                                            </a>
                                        ) : (
                                            <Link
                                                href={link.href}
                                                className="text-xs text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-600 dark:hover:text-zinc-200"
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

                <div className="mt-6 border-t border-zinc-200 pt-4 dark:border-zinc-800">
                    <p className="text-center text-[11px] text-zinc-600">
                        &copy; {new Date().getFullYear()} ViralHighlight. {t('rights')}
                    </p>
                    <p className="mt-1 text-center text-[11px] text-zinc-500 dark:text-zinc-500">
                        {t.rich('made_by', {
                            link: chunks => (
                                <a
                                    href="https://leoncarpe.com"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-medium text-zinc-700 underline decoration-zinc-400 underline-offset-2 transition-colors hover:text-brand-600 dark:text-zinc-400 dark:hover:text-brand-400"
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
