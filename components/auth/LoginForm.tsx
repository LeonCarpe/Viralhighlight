'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import Link from 'next/link'
import { useParams, useSearchParams } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { toast } from 'sonner'
import { toLocale } from '@/lib/i18n/locales'

export function LoginForm() {
    const t = useTranslations('auth')
    const params = useParams()
    const searchParams = useSearchParams()
    const locale = toLocale(params?.locale as string)
    const callbackUrl = searchParams?.get('callbackUrl') ?? `/${locale}/dashboard`

    const [isLoading, setIsLoading] = useState(false)
    const [isGoogleLoading, setIsGoogleLoading] = useState(false)

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setIsLoading(true)
        const fd = new FormData(e.currentTarget)

        const result = await signIn('credentials', {
            email: fd.get('email'),
            password: fd.get('password'),
            redirect: false,
        })

        setIsLoading(false)

        if (result?.error) {
            toast.error(t('errors.invalid_credentials'))
            return
        }

        window.location.href = callbackUrl
    }

    async function handleGoogle() {
        setIsGoogleLoading(true)
        await signIn('google', { callbackUrl })
    }

    return (
        <div className="space-y-4">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
                        {t('email')}
                    </label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                        placeholder={t('email_placeholder')}
                    />
                </div>
                <div>
                    <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1">
                        {t('password')}
                    </label>
                    <input
                        id="password"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        required
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                        placeholder={t('password_placeholder')}
                    />
                </div>
                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full rounded-xl bg-slate-900 py-3 text-sm font-bold text-white transition-all hover:bg-slate-800 disabled:opacity-60"
                >
                    {isLoading ? t('logging_in') : t('sign_in')}
                </button>
            </form>

            <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-slate-100" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-white px-2 text-slate-400">{t('or')}</span>
                </div>
            </div>

            <button
                onClick={handleGoogle}
                disabled={isGoogleLoading}
                className="w-full rounded-xl border border-slate-200 py-3 text-sm font-bold text-slate-700 transition-all hover:bg-slate-50 flex items-center justify-center gap-2 disabled:opacity-60"
            >
                <GoogleIcon />
                {isGoogleLoading ? t('redirecting') : `${t('or_continue_with')} ${t('google')}`}
            </button>

            <p className="text-center text-xs text-slate-500">
                {t('no_account')}{' '}
                <Link
                    href={`/${locale}/signup`}
                    className="font-bold text-brand-600 hover:text-brand-700 transition-colors"
                >
                    {t('sign_up')}
                </Link>
            </p>
        </div>
    )
}

function GoogleIcon() {
    return (
        <svg className="h-4 w-4" viewBox="0 0 24 24">
            <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
            />
            <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
            />
            <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
            />
            <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
            />
        </svg>
    )
}
