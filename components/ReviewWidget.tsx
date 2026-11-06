'use client'

import { useState, useEffect } from 'react'
import { useTranslations } from 'next-intl'
import { ChevronRight, Star } from 'lucide-react'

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
    const [state, setState] = useState<'closed' | 'expanded' | 'fullOpen'>('closed')
    const [rating, setRating] = useState(0)
    const [comment, setComment] = useState('')
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)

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

    useEffect(() => {
        if (state === 'expanded') {
            const timer = setTimeout(() => setState('closed'), 0)
            return () => clearTimeout(timer)
        }
    }, [state])

    return (
        <>
            <style>{bounceHorizontalStyle}</style>
            <div className="fixed bottom-[7%] right-0 z-50">
                {state === 'closed' && (
                    <button
                        onClick={() => setState('expanded')}
                        className="w-[16px] h-20 bg-brand-600 text-white flex items-center justify-center rounded-l-lg hover:bg-brand-700 transition group"
                    >
                        <ChevronRight size={16} className="animate-bounce-h text-white" />
                    </button>
                )}

                {(state === 'expanded' || state === 'fullOpen') && (
                    <div className="w-80 bg-white border-l-2 border-brand-600 rounded-none p-4 shadow-lg">
                        {state === 'expanded' && (
                            <button
                                onClick={() => setState('fullOpen')}
                                className="w-full text-center text-brand-600 font-semibold hover:text-brand-700 text-sm py-2"
                            >
                                {t('leaveReview')}
                            </button>
                        )}

                        {state === 'fullOpen' && (
                            <div className="space-y-3">
                                {success ? (
                                    <div className="text-center py-4 text-emerald-600 font-semibold">
                                        ¡Gracias!
                                    </div>
                                ) : (
                                    <>
                                        <div className="flex gap-1">
                                            {[1, 2, 3, 4, 5].map(i => (
                                                <button
                                                    key={i}
                                                    onClick={() => setRating(i)}
                                                    className="transition"
                                                >
                                                    <Star
                                                        size={24}
                                                        className={
                                                            rating >= i
                                                                ? 'fill-amber-400 text-amber-400'
                                                                : 'text-muted'
                                                        }
                                                    />
                                                </button>
                                            ))}
                                        </div>

                                        <textarea
                                            value={comment}
                                            onChange={e => setComment(e.target.value)}
                                            placeholder={t('comment')}
                                            className="w-full p-2 border border-border rounded-lg text-sm focus:ring-2 focus:ring-brand-600 resize-none"
                                            rows={3}
                                        />

                                        <button
                                            onClick={handleSubmit}
                                            disabled={loading || rating === 0 || !comment.trim()}
                                            className="w-full bg-brand-600 text-white py-2 rounded-lg hover:bg-brand-700 disabled:opacity-50 transition text-sm"
                                        >
                                            {loading ? t('sending') : t('submit')}
                                        </button>

                                        <button
                                            onClick={() => setState('closed')}
                                            className="w-full text-gray-500 text-xs hover:text-gray-700"
                                        >
                                            {t('close')}
                                        </button>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </>
    )
}
