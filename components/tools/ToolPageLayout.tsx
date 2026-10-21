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
import { ArrowRight } from 'lucide-react'
import { useCreditStore } from '@/lib/credits/credit-store'
import { getCreditCost } from '@/lib/credits/config'
import { toast } from 'sonner'
import { FAQPageJsonLd, WebApplicationJsonLd, BreadcrumbListJsonLd, HowToJsonLd } from '@/components/JsonLd'
import CreditsBadge from '@/components/credits/CreditsBadge'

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
        color: 'from-violet-500 to-purple-500',
    }

    const toolNameKey = resolvedTool.nameKey.split('.')[1]
    const toolDescKey = resolvedTool.descriptionKey.split('.')[1]
    const toolName = tTools(`${toolNameKey}.name` as any)
    const toolDescription = tTools(`${toolDescKey}.description` as any)

    const lastFormInput = useRef<Record<string, string> | null>(null)

    const handleGenerate = async (formInput: Record<string, string>) => {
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
                body: JSON.stringify({ toolSlug: resolvedTool.slug, input, locale }),
            })

            const data = await res.json()

            if (res.status === 401) {
                setError(
                    locale === 'es'
                        ? 'Debes iniciar sesión para usar esta herramienta.'
                        : 'Please sign in to use this tool.'
                )
                return
            }

            if (data.error === 'guest_limit_reached') {
                setError(
                    locale === 'es'
                        ? 'Has alcanzado el límite de 2 usos gratuitos al día. Regístrate gratis para obtener 50 créditos mensuales.'
                        : 'You have reached the 2 free daily uses limit. Sign up for free to get 50 monthly credits.'
                )
                return
            }

            if (res.status === 429 || data.error === 'insufficient_credits') {
                setError(
                    locale === 'es'
                        ? 'Sin créditos disponibles. Mejora tu plan para continuar generando.'
                        : 'No credits left. Upgrade your plan to keep generating.'
                )
                return
            }

            if (!res.ok || data.error) {
                const errorMsg = data.details || data.error || t('error_generic')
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
            toast.success(locale === 'es' ? '¡Generación completada!' : 'Generation successful!')
        } catch {
            setError(t('error_generic'))
        } finally {
            setLoading(false)
        }
    }

    const handleCopy = async (text: string, index: number) => {
        await navigator.clipboard.writeText(text)
        setCopiedIndex(index)
        setTimeout(() => setCopiedIndex(null), 2000)
    }

    const relatedSlugs = RELATED_MAPPING[resolvedTool.slug] || []
    const relatedTools =
        relatedSlugs.length > 0
            ? toolList.filter(t => relatedSlugs.includes(t.slug))
            : toolList.filter(t => t.slug !== resolvedTool.slug).slice(0, 3)

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-zinc-950">
            <FAQPageJsonLd faqs={faq || []} />
            <WebApplicationJsonLd
                name={toolName}
                description={toolDescription}
                url={`${BASE_URL}/${locale}/tools/${resolvedTool.slug}`}
            />
            <BreadcrumbListJsonLd
                items={[
                    { name: locale === 'es' ? 'Inicio' : 'Home', url: `${BASE_URL}/${locale}` },
                    { name: locale === 'es' ? 'Herramientas' : 'Tools', url: `${BASE_URL}/${locale}/tools` },
                    { name: toolName, url: `${BASE_URL}/${locale}/tools/${resolvedTool.slug}` },
                ]}
            />
            <HowToJsonLd toolName={toolName} toolDescription={toolDescription} locale={locale} />
            <Navbar />

            {/* ── Header ── */}
            <section className="border-b border-slate-200 bg-white px-4 py-8 sm:px-6 dark:border-zinc-800 dark:bg-zinc-900">
                <div className="mx-auto max-w-7xl flex items-center gap-4">
                    <div
                        className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${resolvedTool.color} shadow-sm border border-slate-100`}
                    >
                        <ToolIcon iconRef={resolvedTool.icon} className="text-white" size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
                            {toolName}
                        </h1>
                        <p className="mt-1 text-sm text-slate-500 dark:text-zinc-600">{toolDescription}</p>
                    </div>
                </div>
            </section>

            {/* ── Main content ── */}
            <section className="px-4 py-8 sm:px-6" id="main-content">
                <div className="mx-auto max-w-7xl grid gap-8 lg:grid-cols-12">
                    {/* Left: Form (sticky) */}
                    <div className="lg:col-span-4 max-lg:order-1">
                        <div className="sticky top-24 space-y-4">
                            <div className="card p-5 shadow-sm border-slate-200 dark:border-zinc-800">
                                <FormComponent onSubmit={handleGenerate} loading={loading} />

                                {/* Advanced options */}
                                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-zinc-800">
                                    <button
                                        type="button"
                                        onClick={() => setAdvancedOpen(v => !v)}
                                        className="flex w-full items-center justify-between text-xs font-semibold text-slate-500 hover:text-slate-700 transition-colors dark:text-zinc-600 dark:hover:text-zinc-200"
                                    >
                                        <span className="flex items-center gap-1.5">
                                            <svg
                                                className="h-3.5 w-3.5"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="2"
                                                    d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
                                                />
                                            </svg>
                                            {t('form.advanced_label' as any)}
                                        </span>
                                        <svg
                                            className={`h-3.5 w-3.5 transition-transform ${advancedOpen ? 'rotate-180' : ''}`}
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M19 9l-7 7-7-7"
                                            />
                                        </svg>
                                    </button>

                                    {advancedOpen && (
                                        <div className="mt-3 space-y-3 animate-fade-in">
                                            <div>
                                                <label htmlFor="advanced-goal" className="mb-1 block text-xs font-semibold text-slate-600 dark:text-zinc-600">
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
                                                <label htmlFor="advanced-extra" className="mb-1 block text-xs font-semibold text-slate-600 dark:text-zinc-600">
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

                            {/* Credit cost for this tool */}
                            {tool?.slug && (
                                <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-zinc-500 px-1">
                                    <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 border border-brand-100 px-2 py-0.5 text-[11px] font-semibold text-brand-700 dark:bg-brand-950 dark:border-brand-900 dark:text-brand-400">
                                        ⚡ {getCreditCost(tool.slug)}{' '}
                                        {getCreditCost(tool.slug) === 1
                                            ? locale === 'es'
                                                ? 'crédito'
                                                : 'credit'
                                            : locale === 'es'
                                              ? 'créditos'
                                              : 'credits'}
                                    </span>
                                    {locale === 'es' ? 'por generación' : 'per generation'}
                                </p>
                            )}

                            {/* Credits badge */}
                            <CreditsBadge />

                            {/* Related tools sidebar */}
                            <div className="hidden lg:block card shadow-sm border-slate-200 dark:border-zinc-800">
                                <h3 className="text-sm font-semibold text-slate-900 mb-4 px-1 dark:text-zinc-100">
                                    {t('related_tools')}
                                </h3>
                                <div className="space-y-3">
                                    {relatedTools.map(related => {
                                        const relatedNameKey = related.nameKey.split('.')[1]
                                        return (
                                            <Link
                                                key={related.slug}
                                                href={getToolUrl(locale, related.slug)}
                                                className="group flex items-center gap-3 rounded-xl border border-slate-100 p-3 hover:border-brand-200 hover:bg-brand-50/50 transition-all dark:border-zinc-800 dark:hover:border-brand-800 dark:hover:bg-brand-950/30"
                                            >
                                                <div
                                                    className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${related.color} text-white shadow-sm`}
                                                >
                                                    <ToolIcon iconRef={related.icon} size={16} />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-bold text-slate-900 truncate group-hover:text-brand-700 dark:text-zinc-100 dark:group-hover:text-brand-400">
                                                        {tTools(`${relatedNameKey}.name` as any)}
                                                    </p>
                                                    <p className="text-[10px] text-slate-500 truncate uppercase tracking-wider font-medium dark:text-zinc-500">
                                                        {related.slug.split('-').join(' ')}
                                                    </p>
                                                </div>
                                                <ArrowRight
                                                    className="w-4 h-4 text-slate-300 group-hover:text-brand-500 group-hover:translate-x-1 transition-all dark:text-zinc-600 dark:group-hover:text-brand-400"
                                                    aria-hidden="true"
                                                />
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
                                className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 animate-fade-in shadow-sm flex items-start gap-3"
                            >
                                <div className="mt-0.5 whitespace-nowrap rounded-full bg-red-100 px-2 py-0.5 text-xs font-bold text-red-600 border border-red-200">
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
                                            {locale === 'es' ? 'Reintentar' : 'Try again'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Loading skeleton */}
                        {loading && (
                            <div className="space-y-4 animate-pulse" aria-label="Loading results" aria-busy="true">
                                {[1, 2, 3, 4, 5].map(i => (
                                    <div
                                        key={i}
                                        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
                                    >
                                        <div className="flex justify-between items-start mb-3">
                                            <div className="h-4 w-1/4 rounded-md bg-slate-100" />
                                            <div className="h-8 w-20 rounded-md bg-slate-50" />
                                        </div>
                                        <div className="space-y-2">
                                            <div className="h-4 w-full rounded-md bg-slate-100" />
                                            <div className="h-4 w-3/4 rounded-md bg-slate-100" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Empty state */}
                        {!loading && results.length === 0 && !error && (
                            <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-12 text-center shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
                                <div
                                    className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${resolvedTool.color} opacity-50 grayscale text-2xl`}
                                >
                                    <ToolIcon iconRef={resolvedTool.icon} size={24} />
                                </div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
                                    {tUi('ready_title')}
                                </h3>
                                <p className="mt-2 text-sm text-slate-500 max-w-sm mx-auto dark:text-zinc-600">
                                    {tUi('ready_desc')}
                                </p>
                            </div>
                        )}

                        {/* Results */}
                        {results.length > 0 && !loading && (
                            <div className="animate-slide-up space-y-6">
                                <div className="flex items-center justify-between border-b border-slate-200 pb-2 dark:border-zinc-800">
                                    <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2 dark:text-zinc-100">
                                        {t('results_title')}
                                        <span className="rounded-full bg-brand-100 px-2 py-0.5 text-xs font-semibold text-brand-700">
                                            {results.length}
                                        </span>
                                    </h2>
                                    <button
                                        onClick={() => setResults([])}
                                        className="flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition-colors dark:text-zinc-600 dark:hover:text-zinc-100 dark:bg-zinc-800 dark:hover:bg-zinc-700"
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
                            <div className="grid gap-8 lg:grid-cols-2 mt-12 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm dark:bg-zinc-900 dark:border-zinc-800">
                                {examples?.length > 0 && (
                                    <div>
                                        <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-900 border-b border-slate-100 pb-2 dark:text-zinc-100 dark:border-zinc-800">
                                            <span className="text-brand-500" aria-hidden="true">
                                                ✨
                                            </span>
                                            {t('examples_title')}
                                        </h3>
                                        <div className="space-y-3">
                                            {examples.map((ex, i) => (
                                                <div
                                                    key={i}
                                                    className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-sm text-slate-700 dark:border-zinc-800 dark:bg-zinc-800/50 dark:text-zinc-300"
                                                >
                                                    {ex}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {faq?.length > 0 && (
                                    <div>
                                        <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-900 border-b border-slate-100 pb-2 dark:text-zinc-100 dark:border-zinc-800">
                                            <span className="text-brand-500" aria-hidden="true">
                                                ❓
                                            </span>
                                            {t('faq_title')}
                                        </h3>
                                        <div className="space-y-4">
                                            {faq.map((item, i) => (
                                                <details key={i} className="group">
                                                    <summary className="flex cursor-pointer items-center justify-between font-semibold text-slate-900 hover:text-brand-600 dark:text-zinc-100 dark:hover:text-brand-400">
                                                        {item.q}
                                                        <svg
                                                            aria-hidden="true"
                                                            className="transition group-open:rotate-180 flex-shrink-0"
                                                            fill="none"
                                                            height="20"
                                                            viewBox="0 0 24 24"
                                                            width="20"
                                                            stroke="currentColor"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            strokeWidth="1.5"
                                                        >
                                                            <path d="M6 9l6 6 6-6" />
                                                        </svg>
                                                    </summary>
                                                    <p className="mt-2 text-sm text-slate-600 leading-relaxed group-open:animate-fade-in dark:text-zinc-600">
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
                            <div className="mt-8 rounded-2xl bg-brand-50/50 p-8 border border-brand-100 dark:bg-brand-950/20 dark:border-brand-900/50">
                                <div className="prose prose-slate max-w-none text-sm text-slate-600 leading-relaxed dark:text-zinc-600">
                                    {seoText}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    )
}
