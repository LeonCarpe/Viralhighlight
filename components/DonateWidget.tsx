'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { X } from 'lucide-react'

declare global {
    interface Window {
        Stripe?: (key: string) => { redirectToCheckout: (config: { sessionId: string }) => Promise<void> }
    }
}

const PRESETS = [10, 20, 30]

interface DonateWidgetProps {
    onClose: () => void
}

export function DonateWidget({ onClose }: DonateWidgetProps) {
    const t = useTranslations('donation')
    const [amount, setAmount] = useState<number | ''>('')
    const [loading, setLoading] = useState(false)

    async function handleDonate(value: number) {
        setLoading(true)
        try {
            const res = await fetch('/api/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ amount: value }),
            })
            const { sessionId } = await res.json()

            if (typeof window !== 'undefined' && window.Stripe) {
                window.Stripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!).redirectToCheckout({
                    sessionId,
                })
            }
        } catch (err) {
            console.error('Donation error:', err)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">{t('donate')}</h2>
                    <button onClick={onClose} className="text-muted hover:text-foreground">
                        <X size={20} />
                    </button>
                </div>

                <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-2">
                        {PRESETS.map(preset => (
                            <button
                                key={preset}
                                onClick={() => handleDonate(preset)}
                                disabled={loading}
                                className="py-2 px-4 border-2 border-brand-200 rounded-lg text-brand-900 font-medium hover:border-brand-600 hover:bg-brand-100 hover:text-brand-950 transition disabled:opacity-50 cursor-pointer"
                            >
                                €{preset}
                            </button>
                        ))}
                    </div>

                    <div>
                        <label className="text-sm font-medium block mb-2">{t('custom')}</label>
                        <div className="flex gap-2">
                            <input
                                type="number"
                                min="1"
                                value={amount}
                                onChange={e => setAmount(e.target.value ? parseInt(e.target.value) : '')}
                                placeholder={t('amount')}
                                className="flex-1 px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-brand-600"
                            />
                            <button
                                onClick={() => amount && handleDonate(amount as number)}
                                disabled={loading || !amount}
                                className="bg-brand-600 text-white px-6 py-2 rounded-lg hover:bg-brand-700 disabled:opacity-50 transition"
                            >
                                {t('donate')}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
