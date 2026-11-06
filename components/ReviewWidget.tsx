'use client'

import { useState, useEffect } from 'react'
import { useTranslations } from 'next-intl'
import { ChevronUp, Star } from 'lucide-react'

export function ReviewWidget() {
    const t = useTranslations('reviews')
    const [state, setState] = useState<'closed' | 'expanded' | 'fullOpen'>('closed')
    const [rating, setRating] = useState(0)
    const [comment, setComment] = useState('')
    const [loading, setLoading] = useState(false)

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
                setRating(0)
                setComment('')
                setState('closed')
            }
        } catch (err) {
            console.error('Review error:', err)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className={`fixed bottom-[7%] right-4 transition-all ${state === 'closed' ? 'h-16' : 'h-auto max-h-96'}`}>
            {state === 'closed' && (
                <button
                    onClick={() => setState('expanded')}
                    className="w-64 bg-blue-600 text-white p-4 rounded-t-lg flex items-center justify-between hover:bg-blue-700 animate-bounce"
                >
                    <span>{t('title')}</span>
                    <ChevronUp size={20} />
                </button>
            )}

            {(state === 'expanded' || state === 'fullOpen') && (
                <div className="w-64 bg-white border-2 border-blue-600 rounded-t-lg p-4 shadow-lg">
                    {state === 'expanded' && (
                        <button
                            onClick={() => setState('fullOpen')}
                            className="w-full text-center text-blue-600 font-semibold hover:text-blue-700"
                        >
                            {t('leaveReview')}
                        </button>
                    )}

                    {state === 'fullOpen' && (
                        <div className="space-y-3">
                            <div className="flex gap-1">
                                {[1, 2, 3, 4, 5].map(i => (
                                    <button key={i} onClick={() => setRating(i)} className="transition">
                                        <Star
                                            size={24}
                                            className={
                                                rating >= i ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                                            }
                                        />
                                    </button>
                                ))}
                            </div>

                            <textarea
                                value={comment}
                                onChange={e => setComment(e.target.value)}
                                placeholder={t('comment')}
                                className="w-full p-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-600 resize-none"
                                rows={3}
                            />

                            <button
                                onClick={handleSubmit}
                                disabled={loading || rating === 0 || !comment.trim()}
                                className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
                            >
                                {loading ? t('sending') : t('submit')}
                            </button>

                            <button
                                onClick={() => setState('closed')}
                                className="w-full text-gray-500 text-sm hover:text-gray-700"
                            >
                                {t('close')}
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
