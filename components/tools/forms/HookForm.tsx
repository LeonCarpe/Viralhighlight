'use client'

import { useState } from 'react'
import { useTranslations, useLocale } from 'next-intl'
import { Sparkles } from 'lucide-react'

interface FormProps {
    onSubmit: (input: Record<string, string>) => void
    loading: boolean
}

export default function HookForm({ onSubmit, loading }: FormProps) {
    const t = useTranslations('tool_page')
    const tP = useTranslations('platforms')
    const tT = useTranslations('tones')
    const tN = useTranslations('niches')
    const locale = useLocale()

    const [topic, setTopic] = useState('')
    const [platform, setPlatform] = useState('tiktok')
    const [tone, setTone] = useState('casual')
    const [target, setTarget] = useState('')

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!topic.trim()) return
        onSubmit({ topic, platform, tone, target })
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    {t('keyword_label')} <span className="text-red-500">*</span>
                </label>
                <textarea
                    value={topic}
                    onChange={e => setTopic(e.target.value)}
                    placeholder={t('keyword_placeholder')}
                    rows={2}
                    className="input-field resize-none"
                    required
                />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
                <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">{t('platform_label')}</label>
                    <select value={platform} onChange={e => setPlatform(e.target.value)} className="select-field">
                        <option value="tiktok">{tP('tiktok')}</option>
                        <option value="instagram">{tP('instagram')}</option>
                        <option value="youtube">{tP('youtube')}</option>
                    </select>
                </div>
                <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">{t('tone_label')}</label>
                    <select value={tone} onChange={e => setTone(e.target.value)} className="select-field">
                        {['funny', 'serious', 'inspirational', 'educational', 'controversial', 'casual'].map(v => (
                            <option key={v} value={v}>{tT(v as any)}</option>
                        ))}
                    </select>
                </div>
                {/* Target Audience */}
                <div className="space-y-2">
                    <label htmlFor="target" className="block text-sm font-semibold text-slate-700">
                        {t('form.target_label')}
                    </label>
                    <div className="relative">
                        <input
                            type="text"
                            id="target"
                            name="target"
                            value={target}
                            onChange={e => setTarget(e.target.value)}
                            placeholder={t('form.target_placeholder')}
                            className="input-field"
                            disabled={loading}
                        />
                    </div>
                </div>
            </div>
            <button type="submit" disabled={loading || !topic.trim()} className="btn-primary w-full justify-center">
                <Sparkles className="h-4 w-4" />
                {loading ? t('generating') : t('generate_button')}
            </button>
        </form>
    )
}
