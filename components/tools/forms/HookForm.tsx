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
                <label htmlFor="hook-1" className="mb-1.5 block text-sm font-semibold text-slate-700">
                    {t('keyword_label')} <span className="text-red-500">*</span>
                </label>
                <input id="hook-1"
                    type="text"
                    value={topic}
                    onChange={e => setTopic(e.target.value)}
                    placeholder={t('keyword_placeholder')}
                    className="input-field"
                    required
                />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col">
                    <label htmlFor="hook-2" className="mb-1.5 block text-sm font-semibold text-slate-700 h-5">{t('platform_label')}</label>
                    <select id="hook-2" value={platform} onChange={e => setPlatform(e.target.value)} className="select-field">
                        <option value="tiktok">{tP('tiktok')}</option>
                        <option value="instagram">{tP('instagram')}</option>
                        <option value="youtube">{tP('youtube')}</option>
                    </select>
                </div>
                <div className="flex flex-col">
                    <label htmlFor="hook-3" className="mb-1.5 block text-sm font-semibold text-slate-700 h-5">{t('tone_label')}</label>
                    <select id="hook-3" value={tone} onChange={e => setTone(e.target.value)} className="select-field">
                        {['funny', 'serious', 'inspirational', 'educational', 'controversial', 'casual'].map(v => (
                            <option key={v} value={v}>{tT(v as any)}</option>
                        ))}
                    </select>
                </div>
            </div>
            <div>
                <label htmlFor="target" className="mb-1.5 block text-sm font-semibold text-slate-700 h-5">
                    {t('form.target_label')}
                </label>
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
            <button type="submit" disabled={loading || !topic.trim()} className="btn-primary w-full justify-center">
                <Sparkles className="h-4 w-4" />
                {loading ? t('generating') : t('generate_button')}
            </button>
        </form>
    )
}
