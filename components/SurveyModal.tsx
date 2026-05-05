'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useLocale } from 'next-intl'
import { Star, Send, X } from 'lucide-react'
import { toast } from 'sonner'

const copy = {
    en: {
        title: 'Share your feedback',
        question: 'How satisfied are you with ViralHighlight?',
        opinion: 'What do you think about the app? What do you like?',
        opinionPlaceholder: 'Share your thoughts...',
        improvements: 'What changes or improvements would you like to see?',
        improvementsPlaceholder: 'New tools, features, changes...',
        later: 'Later',
        send: 'Send',
        selectRating: 'Please select a rating',
        success: 'Thank you for your feedback!',
        error: 'Error sending survey',
        stars: (n: number) => `${n} of 5 stars`,
    },
    es: {
        title: 'Cuéntanos tu opinión',
        question: '¿Qué tan satisfecho estás con ViralHighlight?',
        opinion: '¿Qué te parece la aplicación? ¿Qué te gusta?',
        opinionPlaceholder: 'Comparte tu opinión...',
        improvements: '¿Qué cambios o mejoras te gustaría ver?',
        improvementsPlaceholder: 'Nuevas herramientas, features, cambios...',
        later: 'Más tarde',
        send: 'Enviar',
        selectRating: 'Por favor selecciona una calificación',
        success: '¡Gracias por tu feedback!',
        error: 'Error al enviar la encuesta',
        stars: (n: number) => `${n} de 5 estrellas`,
    },
}

export default function SurveyModal() {
    const { data: session, update: updateSession } = useSession()
    const locale = useLocale()
    const t = copy[locale as 'en' | 'es'] ?? copy.en

    const [open, setOpen] = useState(true)
    const [loading, setLoading] = useState(false)
    const [stars, setStars] = useState(0)
    const [hoverStars, setHoverStars] = useState(0)
    const [opinion, setOpinion] = useState('')
    const [improvements, setImprovements] = useState('')

    // Don't show if user doesn't need survey or modal is closed
    if (!session?.user?.needsSurvey || !open) {
        return null
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (stars === 0) {
            toast.error(t.selectRating)
            return
        }

        setLoading(true)
        try {
            const res = await fetch('/api/survey/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ stars, opinion, improvements }),
            })

            if (!res.ok) {
                throw new Error('Failed to submit survey')
            }

            toast.success(t.success)
            // Refresh session to clear needsSurvey flag
            await updateSession()
            setOpen(false)
        } catch (error) {
            console.error('[survey] Error:', error)
            toast.error(t.error)
        } finally {
            setLoading(false)
        }
    }

    const displayStars = hoverStars || stars

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
                    <h2 className="text-xl font-bold text-slate-900">{t.title}</h2>
                    <button
                        onClick={() => setOpen(false)}
                        className="text-slate-400 hover:text-slate-600"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <form onSubmit={handleSubmit} className="space-y-6 px-6 py-6">
                    {/* Rating */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-900 mb-3">
                            {t.question} *
                        </label>
                        <div className="flex gap-2">
                            {[1, 2, 3, 4, 5].map(num => (
                                <button
                                    key={num}
                                    type="button"
                                    onClick={() => setStars(num)}
                                    onMouseEnter={() => setHoverStars(num)}
                                    onMouseLeave={() => setHoverStars(0)}
                                    className={`transition-transform ${
                                        displayStars >= num
                                            ? 'text-amber-400 scale-110'
                                            : 'text-slate-300 hover:text-amber-300 hover:scale-105'
                                    }`}
                                >
                                    <Star size={32} fill="currentColor" />
                                </button>
                            ))}
                        </div>
                        {stars > 0 && (
                            <p className="mt-2 text-sm text-slate-500">
                                {t.stars(stars)}
                            </p>
                        )}
                    </div>

                    {/* Opinion */}
                    <div>
                        <label htmlFor="opinion" className="block text-sm font-semibold text-slate-900 mb-2">
                            {t.opinion}
                        </label>
                        <textarea
                            id="opinion"
                            value={opinion}
                            onChange={e => setOpinion(e.target.value)}
                            placeholder={t.opinionPlaceholder}
                            className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                            rows={4}
                        />
                    </div>

                    {/* Improvements */}
                    <div>
                        <label htmlFor="improvements" className="block text-sm font-semibold text-slate-900 mb-2">
                            {t.improvements}
                        </label>
                        <textarea
                            id="improvements"
                            value={improvements}
                            onChange={e => setImprovements(e.target.value)}
                            placeholder={t.improvementsPlaceholder}
                            className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                            rows={4}
                        />
                    </div>

                    {/* Buttons */}
                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            className="flex-1 rounded-lg border border-slate-200 bg-white px-4 py-3 font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                        >
                            {t.later}
                        </button>
                        <button
                            type="submit"
                            disabled={loading || stars === 0}
                            className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <Send size={16} />
                            {t.send}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
