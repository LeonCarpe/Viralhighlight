'use client'

import { useTranslations } from 'next-intl'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { Loader2 } from 'lucide-react'
import '@/components/landing/landing.css'
import Link from 'next/link'
import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useParams } from 'next/navigation'
import { toast } from 'sonner'

export default function PricingPage() {
    const tx = useTranslations('pricing_page')
    const tl = useTranslations('landing')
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
        <div className="flex min-h-screen flex-col bg-[#f1eee7]">
            <Navbar />
            <main className="vh-landing flex-grow" id="main-content">
                <section className="pricing-section">
                    <div className="pricing-intro">
                        <div className="eyebrow">
                            <span className="eyebrow-line" /> {tl('pricing_eyebrow')}
                        </div>
                        <h1>{tx('simple_pricing')}</h1>
                        <p>{tx('choose_the_plan_that_best_fits')}</p>
                        <div className="pricing-doodle">✳</div>
                    </div>
                    <div className="pricing-options">
                        <article className="price-card">
                            <div className="price-card-top">
                                <span>{tl('deco.price_free_label')}</span>
                                <span className="price-symbol">↗</span>
                            </div>
                            <h3>{tx('free_version')}</h3>
                            <div className="price-amount">
                                {tx('price_free', { amount: 0 })}<span> / {tx('forever')}</span>
                            </div>
                            <p>{tx('perfect_for_trying_our_tools_and')}</p>
                            <ul>
                                {[tx('n50_monthly_credits'), tx('access_to_all_tools'), tx('standard_support')].map(feature => (
                                    <li key={feature}>{feature}</li>
                                ))}
                            </ul>
                            <Link href={`/${locale ?? 'en'}/signup`} className="button button-dark button-full">
                                {tx('start_for_free')} <span>↗</span>
                            </Link>
                        </article>

                        <article className="price-card price-card-dark">
                            <div className="price-card-top">
                                <span>{tl('deco.price_pack_label')}</span>
                                <span className="price-symbol">✳</span>
                            </div>
                            <span className="price-label">{tx('popular')}</span>
                            <h3>{tx('credits_amount', { count: 1000 })} {tx('credits')}</h3>
                            <div className="price-amount">
                                {tx('price_one_time', { amount: 2.99 })}<span> / {tx('one_time')}</span>
                            </div>
                            <p>{tx('perfect_for_creators_who_need_an')}</p>
                            <ul>
                                {[
                                    tx('n1_000_immediate_credits'),
                                    tx('valid_for_all_tools'),
                                    tx('never_expires'),
                                    tx('priority_support'),
                                ].map(feature => (
                                    <li key={feature}>{feature}</li>
                                ))}
                            </ul>
                            <button onClick={handlePurchase} disabled={loading} className="button button-lime button-full">
                                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>{tx('buy_now')} <span>↗</span></>}
                            </button>
                            <small className="price-footnote">{tx('secure_payment_processed_by_stripe')}</small>
                        </article>
                    </div>
                </section>
            </main>
            <Footer />
        </div>
    )
}
