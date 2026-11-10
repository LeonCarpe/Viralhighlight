'use client'

import { useState, useEffect } from 'react'
import { useTranslations } from 'next-intl'
import { ChevronLeft, Star } from 'lucide-react'

const bounceHorizontalStyle = `
  @keyframes bounce-horizontal {
    0%, 100% { transform: translateX(0); }
    50% { transform: translateX(4px); }
  }
  .animate-bounce-h {
    animation: bounce-horizontal 1s infinite;
  }
`

export function ReviewWidget() {
    const t = useTranslations('reviews')
    const [mounted, setMounted] = useState(false)
    const [state, setState] = useState<'closed' | 'expanded' | 'fullOpen'>('closed')
    const [rating, setRating] = useState(0)
    const [comment, setComment] = useState('')
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const isOpen = state !== 'closed'

    useEffect(() => {
        setMounted(true)
        const style = document.createElement('style')
        style.textContent = bounceHorizontalStyle
        document.head.appendChild(style)
        return () => style.remove()
    }, [])

    async function handleSubmit() {
        if (rating === 0 || !comment.trim()) return

        setLoading(true)
        try {
            const res = await fetch('/api/reviews', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ rating, comment }),
            })
            if (res.ok) {
                setSuccess(true)
                setTimeout(() => {
                    setRating(0)
                    setComment('')
                    setSuccess(false)
                    setState('closed')
                }, 3000)
            }
        } catch (err) {
            console.error('Review error:', err)
        } finally {
            setLoading(false)
        }
    }

    if (!mounted) return null

    return (
        <>
            <div className="fixed bottom-[17%] right-0 z-40">
                {state === 'closed' && (
                    <button
                        onMouseEnter={() => setState('expanded')}
                        className="flex items-center justify-center hover:opacity-80 transition-opacity group"
                    >
                        <ChevronLeft size={30} className="animate-bounce-h text-amber-400" />
                    </button>
                )}

                <div
                    className={`absolute bottom-0 right-0 w-72 bg-white/80 backdrop-blur-md border border-white/20 p-4 shadow-lg transition-transform duration-1000 ease-out ${
                        isOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none'
                    }`}
                    onMouseLeave={() => setState('closed')}
                >
                    {state === 'expanded' && (
                        <button
                            onClick={() => setState('fullOpen')}
                            className="w-full rounded-sm bg-amber-400 py-2 text-sm font-extrabold text-zinc-900 transition hover:-translate-y-0.5 hover:shadow-lg"
                        >
                            {t('leaveReview')}
                        </button>
                    )}

                    {state === 'fullOpen' && (
                        <div className="space-y-3">
                            {success ? (
                                <div className="text-center py-4 font-bold text-zinc-900">{t('thanks')}</div>
                            ) : (
                                <>
                                    <div className="flex gap-1">
                                        {[1, 2, 3, 4, 5].map(i => (
                                            <button key={i} onClick={() => setRating(i)} className="transition">
                                                <Star
                                                    size={24}
                                                    className={
                                                        rating >= i
                                                            ? 'fill-accent-500 text-accent-500'
                                                            : 'text-slate-400'
                                                    }
                                                />
                                            </button>
                                        ))}
                                    </div>

                                    <textarea
                                        value={comment}
                                        onChange={e => setComment(e.target.value)}
                                        placeholder={t('comment')}
                                        className="w-full resize-none rounded-sm border border-slate-200 bg-white p-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none"
                                        rows={3}
                                    />

                                    <button
                                        onClick={handleSubmit}
                                        disabled={loading || rating === 0 || !comment.trim()}
                                        className="w-full rounded-sm bg-zinc-900 py-2 text-sm font-bold text-white transition hover:opacity-85 disabled:opacity-50"
                                    >
                                        {loading ? t('sending') : t('submit')}
                                    </button>

                                    <button
                                        onClick={() => setState('closed')}
                                        className="w-full text-xs text-slate-500 hover:text-zinc-900"
                                    >
                                        {t('close')}
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </>
    )
}
