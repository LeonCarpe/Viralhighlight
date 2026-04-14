'use client'

import { useTranslations } from 'next-intl'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { Check, Zap, ArrowRight, Loader2, Star } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useParams } from 'next/navigation'
import { toast } from 'react-hot-toast'

export default function PricingPage() {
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
            toast.error(locale === 'es' ? 'Error al procesar el pago' : 'Failed to process payment')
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
                            {locale === 'es' ? 'Precios Sencillos' : 'Simple Pricing'}
                        </h1>
                        <p className="mx-auto mt-6 max-w-2xl text-xl text-zinc-500 text-balance">
                            {locale === 'es'
                                ? 'Elige el plan que mejor se adapte a tus necesidades de creación.'
                                : 'Choose the plan that best fits your content creation needs.'}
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
                                    {locale === 'es' ? 'Versión Gratis' : 'Free Version'}
                                </h3>

                                <div className="mt-4 flex items-baseline gap-1">
                                    <span className="text-4xl font-black tracking-tight text-zinc-900">0€</span>
                                    <span className="text-sm font-medium text-zinc-400">
                                        {locale === 'es' ? 'para siempre' : 'forever'}
                                    </span>
                                </div>

                                <p className="mt-6 text-sm text-zinc-500 leading-relaxed">
                                    {locale === 'es'
                                        ? 'Perfecto para probar nuestras herramientas y empezar a crecer.'
                                        : 'Perfect for trying our tools and starting to grow.'}
                                </p>

                                <ul className="mt-8 space-y-3 flex-grow">
                                    {[
                                        locale === 'es' ? '50 Créditos mensuales' : '50 Monthly credits',
                                        locale === 'es' ? 'Acceso a todas las herramientas' : 'Access to all tools',
                                        locale === 'es' ? 'Soporte estándar' : 'Standard support',
                                    ].map((feature) => (
                                        <li key={feature} className="flex items-start gap-3">
                                            <Check className="h-5 w-5 flex-shrink-0 text-zinc-400" />
                                            <span className="text-sm text-zinc-600">{feature}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <Link
                                href={`/${locale ?? 'en'}/signup`}
                                className="mt-10 flex w-full items-center justify-center rounded-2xl border border-zinc-200 py-3.5 text-sm font-bold text-zinc-900 transition-all hover:bg-zinc-50 active:scale-[0.98]"
                            >
                                {locale === 'es' ? 'Empezar gratis' : 'Start for free'}
                            </Link>
                        </div>

                        {/* CARD 2: PAID */}
                        <div className="relative flex flex-col overflow-hidden rounded-3xl border-2 border-brand-600 bg-white p-8 shadow-2xl shadow-brand-100/50 transition-all md:scale-105 z-10">
                            <div className="absolute top-4 right-4">
                                <span className="rounded-full bg-brand-600 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-white">
                                    {locale === 'es' ? 'Popular' : 'Popular'}
                                </span>
                            </div>

                            <div className="relative flex-grow">
                                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                                    <Zap className="h-5 w-5" />
                                </div>

                                <h3 className="mt-4 text-xl font-bold text-zinc-900">
                                    1,000 {locale === 'es' ? 'Créditos' : 'Credits'}
                                </h3>

                                <div className="mt-4 flex items-baseline gap-1">
                                    <span className="text-4xl font-black tracking-tight text-zinc-900">2,99€</span>
                                    <span className="text-sm font-medium text-zinc-400">
                                        {locale === 'es' ? 'pago único' : 'one-time'}
                                    </span>
                                </div>

                                <p className="mt-6 text-sm text-zinc-500 leading-relaxed">
                                    {locale === 'es'
                                        ? 'Ideal para creadores que necesitan un impulso extra para sus redes sociales.'
                                        : 'Perfect for creators who need an extra boost for their social media.'}
                                </p>

                                <ul className="mt-8 space-y-3">
                                    {[
                                        locale === 'es' ? '1,000 Créditos inmediatos' : '1,000 Immediate credits',
                                        locale === 'es' ? 'Válido para todas las herramientas' : 'Valid for all tools',
                                        locale === 'es' ? 'Sin caducidad' : 'Never expires',
                                        locale === 'es' ? 'Soporte prioritario' : 'Priority support',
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
                                        {locale === 'es' ? 'Comprar ahora' : 'Buy Now'}
                                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                                    </>
                                )}
                            </button>

                            <p className="mt-4 text-center text-[10px] text-zinc-400">
                                {locale === 'es'
                                    ? 'Pago seguro procesado por Stripe'
                                    : 'Secure payment processed by Stripe'}
                            </p>
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    )
}
