'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Sparkles } from 'lucide-react'

interface FormProps {
    onSubmit: (input: Record<string, string>) => void
    loading: boolean
}

export default function BioForm({ onSubmit, loading }: FormProps) {
    const t = useTranslations('tool_page')
    const tP = useTranslations('platforms')
    const tT = useTranslations('tones')
    const tN = useTranslations('niches')

    const [name, setName] = useState('')
    const [platform, setPlatform] = useState('instagram')
    const [tone, setTone] = useState('casual')
    const [niche, setNiche] = useState('lifestyle')

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!name.trim()) return
        onSubmit({ name, platform, tone, niche })
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="bio-1" className="mb-1.5 block text-sm font-semibold text-slate-700">
                    {t('name_label')} <span className="text-red-500">*</span>
                </label>
                <input id="bio-1"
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
                    <label htmlFor="bio-2" className="mb-1.5 block text-sm font-semibold text-slate-700">{t('platform_label')}</label>
                    <select id="bio-2" value={platform} onChange={e => setPlatform(e.target.value)} className="select-field">
                        <option value="tiktok">{tP('tiktok')}</option>
                        <option value="instagram">{tP('instagram')}</option>
                        <option value="youtube">{tP('youtube')}</option>
                    </select>
                </div>
                <div>
                    <label htmlFor="bio-3" className="mb-1.5 block text-sm font-semibold text-slate-700">{t('tone_label')}</label>
                    <select id="bio-3" value={tone} onChange={e => setTone(e.target.value)} className="select-field">
                        {['funny', 'serious', 'inspirational', 'educational', 'casual'].map(v => (
                            <option key={v} value={v}>{tT(v as any)}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label htmlFor="bio-4" className="mb-1.5 block text-sm font-semibold text-slate-700">{t('niche_label')}</label>
                    <select id="bio-4" value={niche} onChange={e => setNiche(e.target.value)} className="select-field">
                        {['fitness', 'food', 'finance', 'travel', 'beauty', 'gaming', 'tech', 'education', 'lifestyle', 'business', 'health', 'other'].map(v => (
                            <option key={v} value={v}>{tN(v as any)}</option>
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
