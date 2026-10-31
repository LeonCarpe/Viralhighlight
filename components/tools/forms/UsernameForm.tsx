'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Sparkles } from 'lucide-react'

interface FormProps {
    onSubmit: (input: Record<string, string>) => void
    loading: boolean
}

export default function UsernameForm({ onSubmit, loading }: FormProps) {
    const tx = useTranslations('tool_forms.username')
    const t = useTranslations('tool_page')
    const tP = useTranslations('platforms')
    const tN = useTranslations('niches')

    const [name, setName] = useState('')
    const [platform, setPlatform] = useState('tiktok')
    const [niche, setNiche] = useState('lifestyle')
    const [style, setStyle] = useState('')

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!name.trim()) return
        onSubmit({ name, platform, niche, style })
    }

    const styleOptions = [
        { value: '', label: tx('any_style') },
        { value: 'short and punchy', label: tx('short_punchy') },
        { value: 'playful and fun', label: tx('playful_fun') },
        { value: 'professional', label: tx('professional') },
        { value: 'aesthetic and minimal', label: tx('aesthetic_minimal') },
        { value: 'with numbers', label: tx('with_numbers') },
    ]

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="username-1" className="mb-1.5 block text-sm font-semibold text-slate-700">
                    {t('name_label')} <span className="text-red-500">*</span>
                </label>
                <input id="username-1"
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder={t('name_placeholder')}
                    className="input-field"
                    required
                />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
                <div>
                    <label htmlFor="username-2" className="mb-1.5 block text-sm font-semibold text-slate-700">{t('platform_label')}</label>
                    <select id="username-2" value={platform} onChange={e => setPlatform(e.target.value)} className="select-field">
                        <option value="tiktok">{tP('tiktok')}</option>
                        <option value="instagram">{tP('instagram')}</option>
                        <option value="youtube">{tP('youtube')}</option>
                    </select>
                </div>
                <div>
                    <label htmlFor="username-3" className="mb-1.5 block text-sm font-semibold text-slate-700">{t('niche_label')}</label>
                    <select id="username-3" value={niche} onChange={e => setNiche(e.target.value)} className="select-field">
                        {['fitness', 'food', 'finance', 'travel', 'beauty', 'gaming', 'tech', 'education', 'lifestyle', 'business', 'health', 'other'].map(v => (
                            <option key={v} value={v}>{tN(v as any)}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label htmlFor="username-4" className="mb-1.5 block text-sm font-semibold text-slate-700">{t('style_label')}</label>
                    <select id="username-4" value={style} onChange={e => setStyle(e.target.value)} className="select-field">
                        {styleOptions.map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                    </select>
                </div>
            </div>
            <button type="submit" disabled={loading || !name.trim()} className="btn-primary w-full justify-center">
                <Sparkles className="h-4 w-4" />
                {loading ? t('generating') : t('generate_button')}
            </button>
        </form>
    )
}
