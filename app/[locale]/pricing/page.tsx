'use client'

import { useTranslations } from 'next-intl'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { Check } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

export default function PricingPage() {
    const t = useTranslations('pricing')
    const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('yearly')

    const tiers = [
        {
            name: t('free_name'),
            price: t('free_price'),
            description: t('free_desc'),
            features: t.raw('features_free'),
            cta: t('cta_free'),
            href: '/signup',
            highlight: false,
        },
        {
            name: t('pro_name'),
            price: billingCycle === 'monthly' ? t('pro_price_monthly') : t('pro_price_yearly'),
            description: t('pro_desc'),
            features: billingCycle === 'monthly' ? t.raw('features_pro_monthly') : t.raw('features_pro_yearly'),
            cta: t('cta_pro'),
            href: '/signup',
            highlight: true,
        }
    ]

    return (
        <div className="flex min-h-screen flex-col bg-slate-50">
            <Navbar />
            <main className="flex-grow">
                <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
                    <div className="text-center">
                        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                            {t('title')}
                        </h1>
                        <p className="mx-auto mt-4 max-w-2xl text-xl text-slate-600">
                            {t('subtitle')}
                        </p>

                        {/* Billing Toggle */}
                        <div className="mt-12 flex flex-col items-center gap-2">
                            <div className="flex rounded-full bg-slate-100 p-1 ring-1 ring-slate-200">
                                <button
                                    onClick={() => setBillingCycle('monthly')}
                                    className={`rounded-full px-6 py-2 text-sm font-bold transition-all ${billingCycle === 'monthly' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                >
                                    {t('monthly')}
                                </button>
                                <button
                                    onClick={() => setBillingCycle('yearly')}
                                    className={`flex items-center gap-2 rounded-full px-6 py-2 text-sm font-bold transition-all ${billingCycle === 'yearly' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                >
                                    {t('yearly')}
                                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase transition-colors ${billingCycle === 'yearly' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'}`}>
                                        {t('save')}
                                    </span>
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:mx-auto lg:max-w-4xl">
                        {tiers.map((tier) => (
                            <div
                                key={tier.name}
                                className={`flex flex-col rounded-3xl p-8 shadow-sm transition-all duration-300 ${tier.highlight
                                    ? 'bg-brand-600 text-white ring-4 ring-brand-500/20 scale-105 sm:translate-y-[-10px] shadow-xl shadow-brand-500/20'
                                    : 'bg-white text-slate-900 ring-1 ring-slate-200'
                                    }`}
                            >
                                <h3 className="text-lg font-bold">{tier.name}</h3>
                                <div className="mt-4 flex items-baseline gap-1">
                                    <span className="text-4xl font-bold tracking-tight">{tier.price}</span>
                                    <span className={`text-sm font-medium opacity-80 ${tier.highlight ? 'text-brand-100' : 'text-slate-500'}`}>{t('per_month')}</span>
                                </div>
                                {tier.highlight && billingCycle === 'yearly' && (
                                    <p className="mt-1 text-[10px] font-bold uppercase text-brand-200 tracking-widest">
                                        {t('billed_annually', { price: '480' })}
                                    </p>
                                )}
                                <p className={`mt-2 text-sm ${tier.highlight ? 'text-brand-100' : 'text-slate-500'}`}>
                                    {tier.description}
                                </p>

                                <ul className="mt-8 flex-grow space-y-4">
                                    {tier.features.map((feature: string) => (
                                        <li key={feature} className="flex items-start gap-3">
                                            <Check className={`h-5 w-5 flex-shrink-0 ${tier.highlight ? 'text-brand-200' : 'text-brand-600'}`} />
                                            <span className="text-sm">{feature}</span>
                                        </li>
                                    ))}
                                </ul>

                                <Link
                                    href={tier.href}
                                    className={`mt-10 block rounded-xl px-4 py-3 text-center text-sm font-bold transition-all ${tier.highlight
                                        ? 'bg-white text-brand-600 hover:bg-slate-50'
                                        : 'bg-brand-600 text-white hover:bg-brand-700 shadow-md shadow-brand-500/20'
                                        }`}
                                >
                                    {tier.cta}
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    )
}
