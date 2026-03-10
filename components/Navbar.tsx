'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import { usePathname } from 'next/navigation'
import { useState, useEffect, useCallback } from 'react'
import { Menu, X } from 'lucide-react'

export default function Navbar() {
    const t = useTranslations('nav')
    const locale = useLocale()
    const pathname = usePathname()
    const [mobileOpen, setMobileOpen] = useState(false)
    const [scrolled, setScrolled] = useState(false)

    const otherLocale = locale === 'en' ? 'es' : 'en'
    const otherLocaleLabel = locale === 'en' ? 'ES' : 'EN'
    // Preserve current path when switching locale (replace /en/ with /es/ or vice versa)
    const otherLocalePath = pathname.replace(/^\/(en|es)/, `/${otherLocale}`) || `/${otherLocale}`

    const closeMobile = useCallback(() => setMobileOpen(false), [])

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 8)
        window.addEventListener('scroll', handleScroll, { passive: true })
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    useEffect(() => {
        if (!mobileOpen) return
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') closeMobile()
        }
        document.addEventListener('keydown', handleKeyDown)
        return () => document.removeEventListener('keydown', handleKeyDown)
    }, [mobileOpen, closeMobile])

    return (
        <header
            className={`sticky top-0 z-50 transition-all duration-200 ${scrolled
                ? 'border-b border-zinc-200/80 bg-white/95 shadow-xs backdrop-blur-md'
                : 'border-b border-transparent bg-white/80 backdrop-blur-md'
                }`}
        >
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:absolute focus:z-[60] focus:top-2 focus:left-2 focus:rounded-lg focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-sm focus:text-white focus:font-medium"
            >
                {t('skip_to_content')}
            </a>

            <nav
                className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6"
                aria-label="Main navigation"
            >
                {/* Logo */}
                <Link
                    href={`/${locale}`}
                    aria-label="ViralHighlight home"
                    className="flex items-end gap-2.5 transition-opacity hover:opacity-85"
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
                        priority
                        aria-hidden="true"
                    />
                </Link>

                {/* Desktop nav */}
                <div className="hidden items-center gap-0.5 md:flex">
                    <Link
                        href={`/${locale}/tools`}
                        className="rounded-md px-3.5 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-900"
                    >
                        {t('tools')}
                    </Link>
                    <Link
                        href={`/${locale}/dashboard/saved-inspiration`}
                        className="rounded-md px-3.5 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-900"
                    >
                        {t('viral_library')}
                    </Link>
                    <Link
                        href={`/${locale}/dashboard/viral-radar`}
                        className="rounded-md px-3.5 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-900"
                    >
                        {t('spy_agent')}
                    </Link>
                    <Link
                        href={`/${locale}/pricing`}
                        className="rounded-md px-3.5 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-900"
                    >
                        {t('pricing')}
                    </Link>
                </div>

                {/* Right side */}
                <div className="hidden items-center gap-2 md:flex">
                    <Link
                        href={otherLocalePath}
                        className="rounded-md px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400 transition-colors hover:text-zinc-700"
                    >
                        {otherLocaleLabel}
                    </Link>
                    <Link
                        href={`/${locale}/login`}
                        className="rounded-md px-3.5 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-900"
                    >
                        {t('login')}
                    </Link>
                    <Link
                        href={`/${locale}/signup`}
                        className="btn-primary py-2 text-sm"
                    >
                        {t('signup')}
                    </Link>
                </div>

                {/* Mobile toggle */}
                <button
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-600 transition-colors hover:bg-zinc-100 md:hidden"
                    onClick={() => setMobileOpen(!mobileOpen)}
                    aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                    aria-expanded={mobileOpen}
                    aria-controls="mobile-menu"
                >
                    {mobileOpen
                        ? <X className="h-5 w-5" aria-hidden="true" />
                        : <Menu className="h-5 w-5" aria-hidden="true" />
                    }
                </button>
            </nav>

            {/* Mobile menu */}
            {mobileOpen && (
                <div
                    id="mobile-menu"
                    className="border-t border-zinc-100 bg-white px-4 pb-5 pt-3 md:hidden"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Mobile navigation"
                >
                    <div className="flex flex-col gap-0.5">
                        {[
                            { href: `/${locale}/tools`, label: t('tools') },
                            { href: `/${locale}/dashboard/saved-inspiration`, label: t('viral_library') },
                            { href: `/${locale}/dashboard/viral-radar`, label: t('spy_agent') },
                            { href: `/${locale}/dashboard/comparison`, label: t('comparison') },
                            { href: `/${locale}/pricing`, label: t('pricing') },
                        ].map(link => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className="rounded-lg px-4 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 hover:text-zinc-900"
                                onClick={closeMobile}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>

                    <div className="mt-4 flex flex-col gap-2.5 border-t border-zinc-100 pt-4">
                        <Link
                            href={`/${locale}/signup`}
                            className="btn-primary w-full justify-center py-2.5"
                            onClick={closeMobile}
                        >
                            {t('signup')}
                        </Link>
                        <Link
                            href={`/${locale}/login`}
                            className="btn-secondary w-full justify-center py-2.5"
                            onClick={closeMobile}
                        >
                            {t('login')}
                        </Link>
                        <Link
                            href={otherLocalePath}
                            className="text-center text-xs font-medium text-zinc-400 transition-colors hover:text-zinc-600"
                            onClick={closeMobile}
                        >
                            {t('switch_to')} {otherLocaleLabel}
                        </Link>
                    </div>
                </div>
            )}
        </header>
    )
}
