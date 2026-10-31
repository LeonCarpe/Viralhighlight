import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { ArrowRight, Sparkles, Zap, Magnet, Hash } from 'lucide-react'

const MAIN_TOOLS = [
    { slug: 'hook-generator', nameKey: 'hook_generator', icon: Magnet },
    { slug: 'caption-generator', nameKey: 'caption_generator', icon: Zap },
    { slug: 'hashtag-generator', nameKey: 'hashtag_generator', icon: Hash },
    { slug: 'script-generator', nameKey: 'script_generator', icon: Sparkles },
]

// Conversion section shown under the templated SEO tool pages: links to the main tools
export default async function PowerToolsSection({ locale }: { locale: string }) {
    const t = await getTranslations({ locale, namespace: 'generic_tool_page.power_tools' })
    const tTools = await getTranslations({ locale, namespace: 'tools' })

    return (
        <section className="bg-slate-50 py-16 border-t border-slate-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                    <h2 className="text-2xl font-bold text-slate-900">{t('title')}</h2>
                    <p className="mt-4 text-slate-600">{t('subtitle')}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {MAIN_TOOLS.map(mTool => (
                        <Link
                            key={mTool.slug}
                            href={`/${locale}/tools/${mTool.slug}`}
                            className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all group"
                        >
                            <div className="w-12 h-12 bg-brand-50 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform text-brand-600">
                                <mTool.icon size={24} />
                            </div>
                            <h3 className="font-bold text-slate-900 group-hover:text-brand-600 transition-colors">
                                {tTools(`${mTool.nameKey}.name`)}
                            </h3>
                            <p className="mt-2 text-sm text-slate-500">{t('card_description')}</p>
                            <div className="mt-4 flex items-center text-brand-600 text-sm font-semibold">
                                {t('try_now')}{' '}
                                <ArrowRight size={16} className="ml-1 group-hover:translate-x-1 transition-transform" />
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    )
}
