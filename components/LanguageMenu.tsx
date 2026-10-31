'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useLocale, useTranslations } from 'next-intl'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { Check, ChevronDown, Globe } from 'lucide-react'
import { LOCALES, LOCALE_NAMES, LOCALE_TAGS, stripLocale, toLocale, type Locale } from '@/lib/i18n/locales'

function pathFor(pathname: string, locale: Locale): string {
    const rest = stripLocale(pathname)
    return `/${locale}${rest === '/' ? '' : rest}`
}

// Language switcher: same page, chosen locale. `variant="mobile"` renders an inline list.
export default function LanguageMenu({
    variant = 'desktop',
    onNavigate,
}: {
    variant?: 'desktop' | 'mobile'
    onNavigate?: () => void
}) {
    const t = useTranslations('nav')
    const current = toLocale(useLocale())
    const pathname = usePathname() ?? '/'

    if (variant === 'mobile') {
        return (
            <DropdownMenu.Root modal={false}>
                <DropdownMenu.Trigger
                    aria-label={t('change_language', { language: LOCALE_NAMES[current] })}
                    className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                    <div className="flex items-center justify-between">
                        <span>{LOCALE_NAMES[current]}</span>
                        <ChevronDown className="h-3 w-3" aria-hidden="true" />
                    </div>
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                    <DropdownMenu.Content
                        align="center"
                        sideOffset={6}
                        className="z-[60] min-w-[10rem] rounded-2xl border border-zinc-100 bg-white py-1.5 shadow-xl dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-zinc-950/50"
                    >
                        {LOCALES.map(locale => (
                            <DropdownMenu.Item key={locale} asChild>
                                <Link
                                    href={pathFor(pathname, locale)}
                                    hrefLang={LOCALE_TAGS[locale]}
                                    lang={LOCALE_TAGS[locale]}
                                    aria-current={locale === current ? 'true' : undefined}
                                    onClick={onNavigate}
                                    className="flex cursor-pointer items-center justify-between gap-3 px-4 py-2 text-sm text-zinc-700 outline-none transition-colors hover:bg-zinc-50 data-[highlighted]:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:data-[highlighted]:bg-zinc-800"
                                >
                                    {LOCALE_NAMES[locale]}
                                    {locale === current && (
                                        <Check className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
                                    )}
                                </Link>
                            </DropdownMenu.Item>
                        ))}
                    </DropdownMenu.Content>
                </DropdownMenu.Portal>
            </DropdownMenu.Root>
        )
    }

    return (
        <DropdownMenu.Root modal={false}>
            <DropdownMenu.Trigger
                aria-label={t('change_language', { language: LOCALE_NAMES[current] })}
                className="flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-600 transition-colors hover:text-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:hover:text-zinc-200"
            >
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                {current}
                <ChevronDown className="h-3 w-3" aria-hidden="true" />
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
                <DropdownMenu.Content
                    align="end"
                    sideOffset={6}
                    className="z-[60] min-w-[10rem] rounded-2xl border border-zinc-100 bg-white py-1.5 shadow-xl dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-zinc-950/50"
                >
                    {LOCALES.map(locale => (
                        <DropdownMenu.Item key={locale} asChild>
                            <Link
                                href={pathFor(pathname, locale)}
                                hrefLang={LOCALE_TAGS[locale]}
                                lang={LOCALE_TAGS[locale]}
                                aria-current={locale === current ? 'true' : undefined}
                                className="flex cursor-pointer items-center justify-between gap-3 px-4 py-2 text-sm text-zinc-700 outline-none transition-colors hover:bg-zinc-50 data-[highlighted]:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:data-[highlighted]:bg-zinc-800"
                            >
                                {LOCALE_NAMES[locale]}
                                {locale === current && (
                                    <Check className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
                                )}
                            </Link>
                        </DropdownMenu.Item>
                    ))}
                </DropdownMenu.Content>
            </DropdownMenu.Portal>
        </DropdownMenu.Root>
    )
}
