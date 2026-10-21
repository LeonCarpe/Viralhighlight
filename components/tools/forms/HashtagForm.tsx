'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Sparkles } from 'lucide-react'

interface FormProps {
    onSubmit: (input: Record<string, string>) => void
    loading: boolean
}

export default function HashtagForm({ onSubmit, loading }: FormProps) {
    const t = useTranslations('tool_page')
    const tP = useTranslations('platforms')
    const tN = useTranslations('niches')

    const [topic, setTopic] = useState('')
    const [platform, setPlatform] = useState('instagram')
    const [niche, setNiche] = useState('lifestyle')

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!topic.trim()) return
        onSubmit({ topic, platform, niche })
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="hashtag-1" className="mb-1.5 block text-sm font-semibold text-slate-700">
                    {t('keyword_label')} <span className="text-red-500">*</span>
                </label>
                <input id="hashtag-1"
                    type="text"
                    value={topic}
                    onChange={e => setTopic(e.target.value)}
                    placeholder={t('keyword_placeholder')}
                    className="input-field"
                    required
                />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <label htmlFor="hashtag-2" className="mb-1.5 block text-sm font-semibold text-slate-700">{t('platform_label')}</label>
                    <select id="hashtag-2" value={platform} onChange={e => setPlatform(e.target.value)} className="select-field">
                        <option value="tiktok">{tP('tiktok')}</option>
                        <option value="instagram">{tP('instagram')}</option>
                        <option value="youtube">{tP('youtube')}</option>
                    </select>
                </div>
                <div>
                    <label htmlFor="hashtag-3" className="mb-1.5 block text-sm font-semibold text-slate-700">{t('niche_label')}</label>
                    <select id="hashtag-3" value={niche} onChange={e => setNiche(e.target.value)} className="select-field">
                        {['fitness', 'food', 'finance', 'travel', 'beauty', 'gaming', 'tech', 'education', 'lifestyle', 'business', 'health', 'other'].map(v => (
                            <option key={v} value={v}>{tN(v as any)}</option>
                        ))}
                    </select>
                </div>
            </div>
            <button type="submit" disabled={loading || !topic.trim()} className="btn-primary w-full justify-center">
                <Sparkles className="h-4 w-4" />
                {loading ? t('generating') : t('generate_button')}
            </button>
        </form>
    )
}
