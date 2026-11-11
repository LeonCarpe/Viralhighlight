'use client'

import { useRef, useState } from 'react'
import { useTranslations, useLocale } from 'next-intl'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { RefreshCw } from 'lucide-react'
import { getToolUrl } from '@/lib/utils'
import { toolList, type ToolConfig } from '@/lib/tools/registry'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { ToolResultsView } from './ToolResultsView'
import { ToolIcon } from './ToolIcon'
import { useCreditStore } from '@/lib/credits/credit-store'
import { getCreditCost } from '@/lib/credits/config'
import { toast } from 'sonner'
import { FAQPageJsonLd, WebApplicationJsonLd, BreadcrumbListJsonLd, HowToJsonLd } from '@/components/JsonLd'
import CreditsBadge from '@/components/credits/CreditsBadge'
import PageHero from '@/components/editorial/PageHero'

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://viralhighlight.com'

const RELATED_MAPPING: Record<string, string[]> = {
    'hook-generator': ['script-generator', 'caption-generator', 'hashtag-generator'],
    'script-generator': ['video-ideas', 'hook-generator', 'caption-generator'],
    'caption-generator': ['hashtag-generator', 'emoji-generator', 'cta-generator'],
    'video-ideas': ['script-generator', 'hook-generator', 'viral-video-analyzer'],
    'hashtag-generator': ['caption-generator', 'viral-trend-detector', 'profile-analyzer'],
}

interface ToolPageLayoutProps {
    tool: ToolConfig | undefined
    FormComponent: React.ComponentType<{
        onSubmit: (input: Record<string, string>) => void
        loading: boolean
    }>
    examples: string[]
    faq: { q: string; a: string }[]
    seoText: string
}

export default function ToolPageLayout({ tool, FormComponent, examples, faq, seoText }: ToolPageLayoutProps) {
    const t = useTranslations('tool_page')
    const tUi = useTranslations('tool_ui')
    const tTools = useTranslations('tools')
    const locale = useLocale()

    const tx = useTranslations('tool_page_layout')
    const tUiText = useTranslations('ui')
    const pathname = usePathname()

    const { updateRemaining } = useCreditStore()
    const [results, setResults] = useState<string[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [copiedIndex, setCopiedIndex] = useState<number | null>(null)
    const [advancedOpen, setAdvancedOpen] = useState(false)
    const [goal, setGoal] = useState('')
    const [extraContext, setExtraContext] = useState('')

    const slug = pathname.split('/').pop() ?? ''
    const resolvedTool: ToolConfig = tool ?? {
        slug,
        nameKey: `tools.${slug.replace(/-/g, '_')}.name`,
        descriptionKey: `tools.${slug.replace(/-/g, '_')}.description`,
        category: 'general',
        isPremium: false,
        icon: 'Wand2',
        color: 'from-zinc-900 to-zinc-900',
    }

    const toolNameKey = resolvedTool.nameKey.split('.')[1]
    const toolDescKey = resolvedTool.descriptionKey.split('.')[1]
    const toolName = tTools(`${toolNameKey}.name` as any)
    const toolDescription = tTools(`${toolDescKey}.description` as any)

    const lastFormInput = useRef<Record<string, string> | null>(null)

    const inFlight = useRef(false)

    const handleGenerate = async (formInput: Record<string, string>) => {
        // Ref (not state) so two synchronous submits in the same tick cannot both pass
        if (inFlight.current) return
        inFlight.current = true
        lastFormInput.current = formInput
        const input: Record<string, string> = { ...formInput }
        if (goal) input.goal = goal
        if (extraContext.trim()) input.extra_context = extraContext.trim()
        setLoading(true)
        setError(null)
        setResults([])

        try {
            const res = await fetch('/api/tools/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ toolSlug: resolvedTool.slug, input, locale, requestId: crypto.randomUUID() }),
            })

            const data = await res.json()

            if (res.status === 401) {
                setError(tx('please_sign_in_to_use_this'))
                return
            }

            if (data.error === 'guest_limit_reached') {
                setError(tx('you_have_reached_the_2_free'))
                return
            }

            if (res.status === 429 || data.error === 'insufficient_credits') {
                setError(tx('no_credits_left_upgrade_your_plan'))
                return
            }

            if (!res.ok || data.error) {
                const errorMsg = data.message || data.details || data.error || t('error_generic')
                setError(errorMsg)
                if (data.stack) {
                    console.error('AI Generation Stack Trace:', data.stack)
                }
                return
            }

            if (data.remaining !== undefined) {
                updateRemaining(data.remaining)
            }

            setResults(data.items || [])
            toast.success(tx('generation_successful'))
        } catch {
            setError(t('error_generic'))
        } finally {
            inFlight.current = false
            setLoading(false)
        }
    }

    const handleCopy = async (text: string, index: number) => {
        await navigator.clipboard.writeText(text)
        setCopiedIndex(index)
        setTimeout(() => setCopiedIndex(null), 2000)
    }

    const toolNumber = String(toolList.findIndex(item => item.slug === resolvedTool.slug) + 1).padStart(2, '0')
    const creditCost = tool?.slug ? getCreditCost(tool.slug) : null
    const creditLabel =
        creditCost === null
            ? null
            : `${creditCost} ${creditCost === 1 ? tx('credit') : tx('credits')} ${tx('per_generation')}`

    const relatedSlugs = RELATED_MAPPING[resolvedTool.slug] || []
    const relatedTools =
        relatedSlugs.length > 0
            ? toolList.filter(t => relatedSlugs.includes(t.slug))
            : toolList.filter(t => t.slug !== resolvedTool.slug).slice(0, 3)

    return (
        <div className="min-h-screen bg-[#f1eee7]">
            <FAQPageJsonLd faqs={faq || []} />
            <WebApplicationJsonLd
                name={toolName}
                description={toolDescription}
                url={`${BASE_URL}/${locale}/tools/${resolvedTool.slug}`}
            />
            <BreadcrumbListJsonLd
                items={[
                    { name: tx('home'), url: `${BASE_URL}/${locale}` },
                    { name: tx('tools'), url: `${BASE_URL}/${locale}/tools` },
                    { name: toolName, url: `${BASE_URL}/${locale}/tools/${resolvedTool.slug}` },
                ]}
            />
            <HowToJsonLd toolName={toolName} toolDescription={toolDescription} locale={locale} />
            <Navbar />

            {/* ── Header ── */}
            <PageHero
                size="md"
                eyebrow={`${tx('tools')} / ${toolNumber}`}
                title={toolName}
                lede={toolDescription}
                art={
                    <div className="page-hero-icon">
                        <ToolIcon iconRef={resolvedTool.icon} size={48} />
                    </div>
                }
                stripLeft={creditLabel}
                stripRight="TikTok · Instagram · YouTube"
            />

            {/* ── Main content ── */}
            <section className="ed-wrap py-12" id="main-content">
                <div className="grid gap-10 lg:grid-cols-12">
                    {/* Left: Form (sticky) */}
                    <div className="lg:col-span-4 max-lg:order-1">
                        <div className="sticky top-28 space-y-5">
                            <div className="ed-panel p-5">
                                <FormComponent onSubmit={handleGenerate} loading={loading} />

                                {/* Advanced options */}
                                <div className="mt-4 border-t border-zinc-900/20 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setAdvancedOpen(v => !v)}
                                        className="ed-meta flex w-full items-center justify-between text-zinc-700 transition-colors hover:text-zinc-900"
                                    >
                                        <span>{t('form.advanced_label' as any)}</span>
                                        <span
                                            className={`text-sm transition-transform ${advancedOpen ? 'rotate-180' : ''}`}
                                            aria-hidden="true"
                                        >
                                            ⌄
                                        </span>
                                    </button>

                                    {advancedOpen && (
                                        <div className="mt-3 space-y-3 animate-fade-in">
                                            <div>
                                                <label
                                                    htmlFor="advanced-goal"
                                                    className="mb-1 block text-xs font-semibold text-zinc-700"
                                                >
                                                    {t('form.goal_label' as any)}
                                                </label>
                                                <select
                                                    id="advanced-goal"
                                                    value={goal}
                                                    onChange={e => setGoal(e.target.value)}
                                                    className="select-field text-sm"
                                                    disabled={loading}
                                                >
                                                    <option value="">{t('form.goal_default' as any)}</option>
                                                    <option value="go viral">{t('form.goal_viral' as any)}</option>
                                                    <option value="gain followers">
                                                        {t('form.goal_followers' as any)}
                                                    </option>
                                                    <option value="increase engagement">
                                                        {t('form.goal_engagement' as any)}
                                                    </option>
                                                    <option value="drive sales">{t('form.goal_sales' as any)}</option>
                                                    <option value="educate my audience">
                                                        {t('form.goal_educate' as any)}
                                                    </option>
                                                    <option value="entertain">{t('form.goal_entertain' as any)}</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label
                                                    htmlFor="advanced-extra"
                                                    className="mb-1 block text-xs font-semibold text-zinc-700"
                                                >
                                                    {t('form.extra_label' as any)}
                                                </label>
                                                <textarea
                                                    id="advanced-extra"
                                                    value={extraContext}
                                                    onChange={e => setExtraContext(e.target.value)}
                                                    placeholder={t('form.extra_placeholder' as any)}
                                                    rows={2}
                                                    className="input-field resize-none text-sm"
                                                    disabled={loading}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Credits badge */}
                            <CreditsBadge />

                            {/* Related tools sidebar */}
                            <div className="hidden lg:block">
                                <h3 className="ed-eyebrow mb-3 text-zinc-900">{t('related_tools')}</h3>
                                <div className="border-t border-zinc-900/20">
                                    {relatedTools.map(related => {
                                        const relatedNameKey = related.nameKey.split('.')[1]
                                        return (
                                            <Link
                                                key={related.slug}
                                                href={getToolUrl(locale, related.slug)}
                                                className="ed-row px-2 text-zinc-900 transition-colors hover:bg-white"
                                            >
                                                <ToolIcon iconRef={related.icon} size={24} />
                                                <span className="flex-1 truncate font-display text-sm font-bold tracking-[-0.04em]">
                                                    {tTools(`${relatedNameKey}.name` as any)}
                                                </span>
                                                <span aria-hidden="true">↗</span>
                                            </Link>
                                        )
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right: Results */}
                    <div className="lg:col-span-8 max-lg:order-2 space-y-8">
                        {/* Error */}
                        {error && (
                            <div
                                role="alert"
                                className="flex items-start gap-3 border border-red-300 bg-red-50 p-4 text-sm text-red-800 animate-fade-in"
                            >
                                <div className="mt-0.5 bg-red-600 px-2 py-0.5 font-mono text-xs font-bold text-white">
                                    !
                                </div>
                                <div className="flex-1">
                                    {error}
                                    {lastFormInput.current && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                lastFormInput.current && handleGenerate(lastFormInput.current)
                                            }
                                            className="mt-2 block font-semibold underline underline-offset-2 hover:text-red-900"
                                        >
                                            {tx('try_again')}
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Loading state */}
                        {loading && (
                            <div
                                className="flex flex-col items-center justify-center py-12 gap-4"
                                aria-label={tx('loading_results')}
                                aria-busy="true"
                            >
                                <div className="relative w-10 h-10">
                                    <div className="absolute inset-0 border-4 border-zinc-200 rounded-full"></div>
                                    <div className="absolute inset-0 border-4 border-transparent border-t-zinc-900 rounded-full animate-spin"></div>
                                </div>
                                <p className="text-sm text-zinc-600">{tUiText('generating_content')}</p>
                                <p className="text-xs text-zinc-500">{tUiText('generating_hint')}</p>
                            </div>
                        )}

                        {/* Loading state — skeleton cards */}
                        {loading && (
                            <div className="animate-slide-up space-y-4">
                                <div className="flex items-center justify-between border-b border-zinc-900/20 pb-3">
                                    <h2 className="flex items-center gap-3 font-display text-2xl font-bold tracking-[-0.05em] text-zinc-900">
                                        {t('results_title')}
                                    </h2>
                                </div>
                                <div className="space-y-4">
                                    {[1, 2, 3].map(i => (
                                        <div
                                            key={i}
                                            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                                        >
                                            {/* Badge skeleton */}
                                            <div className="mb-3 flex items-center">
                                                <div className="h-6 w-24 rounded-md bg-slate-200 animate-pulse" />
                                            </div>
                                            {/* Content skeleton */}
                                            <div className="space-y-3 pr-20">
                                                <div className="h-4 w-full rounded bg-slate-200 animate-pulse" />
                                                <div className="h-4 w-5/6 rounded bg-slate-200 animate-pulse" />
                                                <div className="h-4 w-4/5 rounded bg-slate-200 animate-pulse" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Empty state */}
                        {!loading && results.length === 0 && !error && (
                            <div className="border border-dashed border-zinc-900/40 p-12 text-center">
                                <div className="mx-auto mb-5 flex h-14 w-14 -rotate-6 items-center justify-center bg-brand-300 text-zinc-900 shadow-[5px_5px_0_rgba(41,40,36,0.16)]">
                                    <ToolIcon iconRef={resolvedTool.icon} size={24} />
                                </div>
                                <h3 className="font-display text-2xl font-bold tracking-[-0.05em] text-zinc-900">
                                    {tUi('ready_title')}
                                </h3>
                                <p className="mx-auto mt-2 max-w-sm text-sm text-zinc-600">{tUi('ready_desc')}</p>
                            </div>
                        )}

                        {/* Results */}
                        {results.length > 0 && !loading && (
                            <div className="animate-slide-up space-y-6">
                                <div className="flex items-center justify-between border-b border-zinc-900/20 pb-3">
                                    <h2 className="flex items-center gap-3 font-display text-2xl font-bold tracking-[-0.05em] text-zinc-900">
                                        {t('results_title')}
                                        <span className="ed-tag">{results.length}</span>
                                    </h2>
                                    <button
                                        onClick={() => setResults([])}
                                        className="flex items-center gap-1.5 border border-zinc-900 px-3 py-1.5 text-xs font-bold text-zinc-900 transition-colors hover:bg-white"
                                    >
                                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                                        {t('regenerate')}
                                    </button>
                                </div>

                                <ToolResultsView
                                    slug={resolvedTool.slug}
                                    results={results}
                                    locale={locale}
                                    copiedIndex={copiedIndex}
                                    onCopy={handleCopy}
                                    copyLabel={t('copy')}
                                    copiedLabel={t('copied')}
                                />
                            </div>
                        )}

                        {/* Examples + FAQ */}
                        {(examples?.length > 0 || faq?.length > 0) && (
                            <div className="grid gap-10 pt-6 lg:grid-cols-2">
                                {examples?.length > 0 && (
                                    <div>
                                        <h3 className="ed-eyebrow mb-4 text-zinc-900">{t('examples_title')}</h3>
                                        <div className="border-t border-zinc-900/20">
                                            {examples.map((ex, i) => (
                                                <div key={i} className="ed-row items-start text-sm text-zinc-800">
                                                    <span className="mt-0.5 font-mono text-xs text-accent-600">
                                                        {String(i + 1).padStart(2, '0')}
                                                    </span>
                                                    <span>{ex}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {faq?.length > 0 && (
                                    <div>
                                        <h3 className="ed-eyebrow mb-4 text-zinc-900">{t('faq_title')}</h3>
                                        <div className="border-t border-zinc-900/20">
                                            {faq.map((item, i) => (
                                                <details key={i} className="group border-b border-zinc-900/20 py-4">
                                                    <summary className="flex cursor-pointer items-center justify-between gap-4 font-display font-bold tracking-[-0.03em] text-zinc-900">
                                                        {item.q}
                                                        <span
                                                            className="flex-shrink-0 text-lg transition group-open:rotate-45"
                                                            aria-hidden="true"
                                                        >
                                                            ＋
                                                        </span>
                                                    </summary>
                                                    <p className="mt-2 text-sm leading-relaxed text-zinc-600 group-open:animate-fade-in">
                                                        {item.a}
                                                    </p>
                                                </details>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* SEO text */}
                        {seoText && (
                            <div className="bg-brand-300 p-8 text-sm leading-relaxed text-zinc-900 shadow-[8px_10px_0_rgba(41,40,36,0.12)]">
                                {seoText}
                            </div>
                        )}
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    )
}
