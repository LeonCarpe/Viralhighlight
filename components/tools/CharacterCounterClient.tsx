'use client'

import { useState } from 'react'
import { useTranslations, useLocale } from 'next-intl'
import { Type, AlertCircle, Info, Copy, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

export function CharacterCounterClient() {
    const locale = useLocale()
    const tx = useTranslations('character_counter_client')
    const [text, setText] = useState('')
    const [copied, setCopied] = useState(false)

    // Platform limits
    const limits = {
        instagram: 2200,
        tiktok: 2200,
        youtube: 100, // Short title
        twitter: 280
    }

    const t = useTranslations('tool_page.character_counter')

    const currentLength = text.length

    // Limits check
    const overInstagram = currentLength > limits.instagram
    const overTikTok = currentLength > limits.tiktok
    const overTwitter = currentLength > limits.twitter

    const handleCopy = () => {
        navigator.clipboard.writeText(text)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    return (
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <label htmlFor="text" className="mb-3 flex items-center justify-between text-sm font-bold text-slate-800">
                        <span className="flex items-center gap-2">
                            <Type className="h-4 w-4 text-brand-500" />
                            {t('text_label')}
                        </span>

                        <div className={cn(
                            "rounded-full px-3 py-1 text-xs font-bold font-mono transition-colors",
                            currentLength > 0 ? "bg-brand-100 text-brand-700" : "bg-slate-100 text-slate-500"
                        )}>
                            {t('character_count', { count: currentLength })}
                        </div>
                    </label>

                    <div className="relative">
                        <textarea
                            id="text"
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            placeholder={t('placeholder')}
                            rows={12}
                            className="w-full resize-none rounded-xl border border-slate-200 p-4 text-sm leading-relaxed placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
                            spellCheck={false}
                        />

                        <div className="absolute bottom-4 right-4">
                            <button
                                onClick={handleCopy}
                                disabled={currentLength === 0}
                                className={cn(
                                    "flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-200 disabled:opacity-50",
                                    copied && "bg-brand-50 text-brand-600 hover:bg-brand-100"
                                )}
                            >
                                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                                {copied ? (tx('copied')) : t('copy_button')}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="space-y-6 lg:col-span-5">
                <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-6">
                    <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-800">
                        <Info className="h-4 w-4 text-slate-500" />
                        {t('platform_limits_title')}
                    </h3>

                    <div className="space-y-3">
                        <LimitBadge
                            name="Instagram (Caption)"
                            current={currentLength}
                            limit={limits.instagram}
                            over={overInstagram}
                            locale={locale}
                        />
                        <LimitBadge
                            name="TikTok (Caption)"
                            current={currentLength}
                            limit={limits.tiktok}
                            over={overTikTok}
                            locale={locale}
                        />
                        <LimitBadge
                            name="X / Twitter (Post)"
                            current={currentLength}
                            limit={limits.twitter}
                            over={overTwitter}
                            locale={locale}
                        />
                        <LimitBadge
                            name="YouTube (Short Title)"
                            current={currentLength}
                            limit={limits.youtube}
                            over={currentLength > limits.youtube}
                            locale={locale}
                        />
                    </div>
                </div>

                <div className="rounded-2xl border border-brand-200 bg-gradient-to-br from-brand-50 to-white p-6 shadow-sm">
                    <h3 className="mb-2 text-sm font-bold text-brand-900">
                        {t('why_it_matters_title')}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-600">
                        {t('why_it_matters_desc')}
                    </p>
                </div>
            </div>
        </div>
    )
}

function LimitBadge({ name, current, limit, over, locale }: { name: string, current: number, limit: number, over: boolean, locale: string }) {
    const isClose = current > 0 && current >= limit * 0.9 && !over

    return (
        <div className={cn(
            "flex items-center justify-between rounded-xl border p-3 transition-colors",
            over ? "border-red-200 bg-red-50 text-red-900" : isClose ? "border-amber-200 bg-amber-50 text-amber-900" : "border-slate-200 bg-white text-slate-700"
        )}>
            <div className="font-semibold text-sm flex items-center gap-2">
                {name}
                {over && <AlertCircle className="h-3.5 w-3.5 text-red-500" />}
            </div>
            <div className={cn(
                "text-xs font-mono font-bold px-2 py-1 rounded-md",
                over ? "bg-red-100 text-red-700" : isClose ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-600"
            )}>
                {current} / {limit}
            </div>
        </div>
    )
}
