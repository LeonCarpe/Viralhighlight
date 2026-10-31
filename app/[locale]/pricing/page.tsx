'use client'

import { useTranslations } from 'next-intl'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { Check, Zap, ArrowRight, Loader2, Star } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useParams } from 'next/navigation'
import { toast } from 'sonner'

export default function PricingPage() {
    const tx = useTranslations('pricing_page')
    const t = useTranslations('pricing')
    const { data: session } = useSession()
    const router = useRouter()
    const { locale } = useParams()
    const [loading, setLoading] = useState(false)

    const CREDIT_PRICE_ID = 'price_1T9UC00W42iTwDzWOmMcGDp0'

    const handlePurchase = async () => {
        if (!session) {
            router.push(`/${locale ?? 'en'}/signup`)
            return
        }

        setLoading(true)
        try {
            const res = await fetch('/api/stripe/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    priceId: CREDIT_PRICE_ID,
                    mode: 'payment',
                    locale: locale ?? 'en'
                })
            })

            const data = await res.json()
            if (data.url) {
                window.location.href = data.url
            } else {
                throw new Error('Failed to create checkout session')
            }
        } catch (error) {
            console.error(error)
            toast.error(tx('failed_to_process_payment'))
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen flex-col bg-white">
            <Navbar />
            <main className="flex-grow">
                <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:py-24">
                    <div className="text-center">
                        <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900 sm:text-6xl text-balance">
                            {tx('simple_pricing')}
                        </h1>
                        <p className="mx-auto mt-6 max-w-2xl text-xl text-zinc-500 text-balance">
                            {tx('choose_the_plan_that_best_fits')}
                        </p>
                    </div>

                    <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-2 lg:max-w-4xl lg:mx-auto">
                        {/* CARD 1: FREE */}
                        <div className="relative flex flex-col overflow-hidden rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm transition-all hover:shadow-md">
                            <div className="relative flex-grow">
                                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-50 text-zinc-600">
                                    <Star className="h-5 w-5" />
                                </div>

                                <h3 className="mt-4 text-xl font-bold text-zinc-900">
                                    {tx('free_version')}
                                </h3>

                                <div className="mt-4 flex items-baseline gap-1">
                                    <span className="text-4xl font-black tracking-tight text-zinc-900">0€</span>
                                    <span className="text-sm font-medium text-zinc-600">
                                        {tx('forever')}
                                    </span>
                                </div>

                                <p className="mt-6 text-sm text-zinc-500 leading-relaxed">
                                    {tx('perfect_for_trying_our_tools_and')}
                                </p>

                                <ul className="mt-8 space-y-3 flex-grow">
                                    {[
                                        tx('n50_monthly_credits'),
                                        tx('access_to_all_tools'),
                                        tx('standard_support'),
                                    ].map((feature) => (
                                        <li key={feature} className="flex items-start gap-3">
                                            <Check className="h-5 w-5 flex-shrink-0 text-zinc-600" />
                                            <span className="text-sm text-zinc-600">{feature}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <Link
                                href={`/${locale ?? 'en'}/signup`}
                                className="mt-10 flex w-full items-center justify-center rounded-2xl border border-zinc-200 py-3.5 text-sm font-bold text-zinc-900 transition-all hover:bg-zinc-50 active:scale-[0.98]"
                            >
                                {tx('start_for_free')}
                            </Link>
                        </div>

                        {/* CARD 2: PAID */}
                        <div className="relative flex flex-col overflow-hidden rounded-3xl border-2 border-brand-600 bg-white p-8 shadow-2xl shadow-brand-100/50 transition-all md:scale-105 z-10">
                            <div className="absolute top-4 right-4">
                                <span className="rounded-full bg-brand-600 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-white">
                                    {tx('popular')}
                                </span>
                            </div>

                            <div className="relative flex-grow">
                                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                                    <Zap className="h-5 w-5" />
                                </div>

                                <h3 className="mt-4 text-xl font-bold text-zinc-900">
                                    1,000 {tx('credits')}
                                </h3>

                                <div className="mt-4 flex items-baseline gap-1">
                                    <span className="text-4xl font-black tracking-tight text-zinc-900">2,99€</span>
                                    <span className="text-sm font-medium text-zinc-600">
                                        {tx('one_time')}
                                    </span>
                                </div>

                                <p className="mt-6 text-sm text-zinc-500 leading-relaxed">
                                    {tx('perfect_for_creators_who_need_an')}
                                </p>

                                <ul className="mt-8 space-y-3">
                                    {[
                                        tx('n1_000_immediate_credits'),
                                        tx('valid_for_all_tools'),
                                        tx('never_expires'),
                                        tx('priority_support'),
                                    ].map((feature) => (
                                        <li key={feature} className="flex items-start gap-3">
                                            <Check className="h-5 w-5 flex-shrink-0 text-brand-600" />
                                            <span className="text-sm font-bold text-zinc-900">{feature}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <button
                                onClick={handlePurchase}
                                disabled={loading}
                                className="group mt-10 flex w-full items-center justify-center gap-2 rounded-2xl bg-zinc-900 px-6 py-3.5 text-sm font-bold text-white transition-all hover:bg-black hover:shadow-xl active:scale-[0.98] disabled:opacity-50"
                            >
                                {loading ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <>
                                        {tx('buy_now')}
                                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                                    </>
                                )}
                            </button>

                            <p className="mt-4 text-center text-[10px] text-zinc-600">
                                {tx('secure_payment_processed_by_stripe')}
                            </p>
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    )
}
