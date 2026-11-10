'use client'

import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { useState, useEffect, useCallback, useRef } from 'react'
import { Menu, X, ChevronDown, LogOut, LayoutDashboard, History, BookOpen } from 'lucide-react'
import { useSession, signOut } from 'next-auth/react'
import LanguageMenu from '@/components/LanguageMenu'
import BrandMark from '@/components/BrandMark'

export default function Navbar() {
    const t = useTranslations('nav')
    const locale = useLocale()
    const tx = useTranslations('navbar')
    const { data: session, status } = useSession()
    const [mobileOpen, setMobileOpen] = useState(false)
    const [scrolled, setScrolled] = useState(false)
    const [userMenuOpen, setUserMenuOpen] = useState(false)
    const userMenuRef = useRef<HTMLDivElement>(null)

    const closeMobile = useCallback(() => setMobileOpen(false), [])

    const isPro = (session?.user as { plan?: string } | null)?.plan === 'pro'
    const firstName = session?.user?.name?.split(' ')[0] ?? session?.user?.email?.split('@')[0] ?? ''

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

    // Close user menu on outside click
    useEffect(() => {
        if (!userMenuOpen) return
        const handleClick = (e: MouseEvent) => {
            if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
                setUserMenuOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClick)
        return () => document.removeEventListener('mousedown', handleClick)
    }, [userMenuOpen])

    return (
        <header
            className={`sticky top-0 z-50 transition-all duration-200 ${
                scrolled
                    ? 'border-b border-[#292824]/20 bg-[#f1eee7]/95 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/95'
                    : 'border-b border-[#292824]/20 bg-[#f1eee7] dark:border-zinc-800/80 dark:bg-zinc-950'
            }`}
            style={{ fontFamily: 'var(--font-vh-body), sans-serif' }}
        >
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:absolute focus:z-[60] focus:top-2 focus:left-2 focus:rounded-lg focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-sm focus:text-white focus:font-medium"
            >
                {t('skip_to_content')}
            </a>

            <nav
                className="mx-auto flex h-[68px] max-w-[1380px] items-center justify-between px-4 sm:px-6 md:h-[82px] lg:px-10"
                aria-label={tx('main_navigation')}
            >
                {/* Logo */}
                <Link
                    href={`/${locale}`}
                    aria-label={tx('home_link')}
                    className="flex items-center gap-2.5 text-[#292824] transition-opacity hover:opacity-85 dark:text-zinc-50"
                >
                    <BrandMark className="h-7 w-auto" />
                    <span
                        className="text-xl font-bold leading-none tracking-[-1.2px]"
                        style={{ fontFamily: 'var(--font-vh-display), sans-serif' }}
                    >
                        viral<span className="font-normal">highlight</span>
                    </span>
                </Link>

                {/* Desktop nav */}
                <div className="hidden items-center gap-0.5 md:flex">
                    <Link
                        href={`/${locale}/tools`}
                        className="px-3.5 py-2 text-xs font-bold text-[#292824] transition-opacity hover:opacity-55 dark:text-zinc-300"
                    >
                        {t('tools')}
                    </Link>
                    <Link
                        href={`/${locale}/blog`}
                        className="px-3.5 py-2 text-xs font-bold text-[#292824] transition-opacity hover:opacity-55 dark:text-zinc-300"
                    >
                        {t('blog')}
                    </Link>
                    <Link
                        href={`/${locale}/pricing`}
                        className="px-3.5 py-2 text-xs font-bold text-[#292824] transition-opacity hover:opacity-55 dark:text-zinc-300"
                    >
                        {t('pricing')}
                    </Link>
                </div>

                {/* Right side */}
                <div className="hidden items-center gap-2 md:flex">
                    <LanguageMenu />

                    {status === 'loading' ? (
                        <div className="h-8 w-24 rounded-lg bg-zinc-100 animate-pulse" />
                    ) : session ? (
                        /* Logged-in user menu */
                        <div className="relative" ref={userMenuRef}>
                            <button
                                onClick={() => setUserMenuOpen(v => !v)}
                                className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 shadow-xs transition-all hover:bg-zinc-50 hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800 dark:hover:border-zinc-600"
                            >
                                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-[10px] font-black text-white uppercase">
                                    {firstName.charAt(0)}
                                </div>
                                <span className="max-w-[100px] truncate">{firstName}</span>
                                {isPro && (
                                    <span className="rounded-full bg-brand-100 px-1.5 py-0.5 text-[10px] font-black uppercase tracking-wide text-brand-700">
                                        {tx('pro_label')}
                                    </span>
                                )}
                                <ChevronDown
                                    className={`h-3.5 w-3.5 text-zinc-600 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`}
                                />
                            </button>

                            {userMenuOpen && (
                                <div className="absolute right-0 top-full mt-1.5 w-48 rounded-2xl border border-zinc-100 bg-white shadow-xl py-1.5 z-50 dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-zinc-950/50">
                                    <div className="px-4 py-2 border-b border-zinc-100 mb-1 dark:border-zinc-800">
                                        <p className="text-xs font-bold text-zinc-900 truncate dark:text-zinc-100">
                                            {session.user?.name ?? session.user?.email}
                                        </p>
                                        <p className="text-[11px] text-zinc-600 truncate">{session.user?.email}</p>
                                    </div>
                                    <Link
                                        href={`/${locale}/dashboard`}
                                        onClick={() => setUserMenuOpen(false)}
                                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-50 transition-colors dark:text-zinc-300 dark:hover:bg-zinc-800"
                                    >
                                        <LayoutDashboard className="h-4 w-4 text-zinc-500" />
                                        {t('dashboard')}
                                    </Link>
                                    <Link
                                        href={`/${locale}/dashboard/history`}
                                        onClick={() => setUserMenuOpen(false)}
                                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-50 transition-colors dark:text-zinc-300 dark:hover:bg-zinc-800"
                                    >
                                        <History className="h-4 w-4 text-zinc-500" />
                                        {tx('history')}
                                    </Link>
                                    <Link
                                        href={`/${locale}/blog`}
                                        onClick={() => setUserMenuOpen(false)}
                                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-50 transition-colors dark:text-zinc-300 dark:hover:bg-zinc-800"
                                    >
                                        <BookOpen className="h-4 w-4 text-zinc-500" />
                                        {t('blog')}
                                    </Link>
                                    <button
                                        onClick={() => {
                                            setUserMenuOpen(false)
                                            signOut({ callbackUrl: `/${locale}` })
                                        }}
                                        className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-50 transition-colors border-t border-zinc-100 mt-1 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:border-zinc-800"
                                    >
                                        <LogOut className="h-4 w-4 text-zinc-500" />
                                        {tx('sign_out')}
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        /* Guest buttons */
                        <>
                            <Link
                                href={`/${locale}/login`}
                                className="px-3.5 py-2 text-xs font-bold text-[#292824] transition-opacity hover:opacity-55 dark:text-zinc-300"
                            >
                                {t('login')}
                            </Link>
                            <Link
                                href={`/${locale}/signup`}
                                className="inline-flex min-h-10 items-center gap-4 rounded-sm bg-[#292824] px-4 text-xs font-extrabold text-[#fffdf8] transition hover:-translate-y-0.5 hover:shadow-[5px_5px_0_rgba(41,40,36,0.16)] dark:bg-[#c8f451] dark:text-[#292824]"
                            >
                                {t('signup')} <span aria-hidden="true">↗</span>
                            </Link>
                        </>
                    )}
                </div>

                {/* Mobile toggle */}
                <button
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-600 transition-colors hover:bg-zinc-100 md:hidden dark:text-zinc-300 dark:hover:bg-zinc-800"
                    onClick={() => setMobileOpen(!mobileOpen)}
                    aria-label={mobileOpen ? tx('close_menu') : tx('open_menu')}
                    aria-expanded={mobileOpen}
                    aria-controls="mobile-menu"
                >
                    {mobileOpen ? (
                        <X className="h-5 w-5" aria-hidden="true" />
                    ) : (
                        <Menu className="h-5 w-5" aria-hidden="true" />
                    )}
                </button>
            </nav>

            {/* Mobile menu */}
            {mobileOpen && (
                <div
                    id="mobile-menu"
                    className="border-t border-[#292824]/20 bg-[#f1eee7] px-4 pb-5 pt-3 md:hidden dark:border-zinc-800 dark:bg-zinc-950"
                    role="dialog"
                    aria-modal="true"
                    aria-label={tx('mobile_navigation')}
                >
                    <div className="flex flex-col gap-0.5">
                        {[
                            { href: `/${locale}/tools`, label: t('tools') },
                            { href: `/${locale}/pricing`, label: t('pricing') },
                            { href: `/${locale}/blog`, label: t('blog') },
                        ].map(link => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className="rounded-lg px-4 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                                onClick={closeMobile}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>

                    <div className="mt-4 flex flex-col gap-2.5 border-t border-zinc-100 pt-4 dark:border-zinc-800">
                        {session ? (
                            <>
                                <div className="flex items-center gap-3 px-1 py-1">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-sm font-black text-white uppercase">
                                        {firstName.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                                            {firstName}
                                        </p>
                                        <p className="text-xs text-zinc-600">
                                            {isPro ? tx('plan_pro') : tx('plan_free')}
                                        </p>
                                    </div>
                                </div>
                                <Link
                                    href={`/${locale}/dashboard`}
                                    className="btn-secondary w-full justify-center py-2.5"
                                    onClick={closeMobile}
                                >
                                    {t('dashboard')}
                                </Link>
                                <button
                                    onClick={() => {
                                        closeMobile()
                                        signOut({ callbackUrl: `/${locale}` })
                                    }}
                                    className="w-full rounded-xl border border-zinc-200 py-2.5 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-600 dark:hover:bg-zinc-800"
                                >
                                    {tx('sign_out')}
                                </button>
                            </>
                        ) : (
                            <>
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
                            </>
                        )}
                        <LanguageMenu variant="mobile" onNavigate={closeMobile} />
                    </div>
                </div>
            )}
        </header>
    )
}
