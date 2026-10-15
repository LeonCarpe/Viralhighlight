import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import { useLocale, useTranslations } from 'next-intl'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import HookForm from '@/components/tools/forms/HookForm'
import toolConfig from './config.json'
import Link from 'next/link'
import { ArrowRight, Sparkles, Zap, Magnet, Hash } from 'lucide-react'
import { setRequestLocale } from 'next-intl/server';

export const dynamic = 'force-static'

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    return getToolMetadata(toolConfig.slug, locale)
}

export default async function SeoToolPage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params;

    const {
        locale
    } = params;

    setRequestLocale(locale);
    const tool = toolConfig as import('@/lib/tools/registry').ToolConfig

    // Standard SEO Page Content
    const examples = [
        "Example 1: Viral hook for any niche",
        "Example 2: Engaging caption that drives clicks",
        "Example 3: Optimized hashtags for maximum reach"
    ]

    const faq = [
        { q: "Is this tool free?", a: "Yes, all our basic SEO tools are 100% free to use." },
        { q: "How does it work?", a: "Our AI analyzes your niche and topic to generate high-performing assets." }
    ]

    const mainToolsLinks = [
        { slug: 'hook-generator', name: 'Hook Generator', icon: Magnet },
        { slug: 'caption-generator', name: 'Caption Generator', icon: Zap },
        { slug: 'hashtag-generator', name: 'Hashtag Generator', icon: Hash },
        { slug: 'script-generator', name: 'Script Generator', icon: Sparkles }
    ]

    return (
        <div className="flex flex-col min-h-screen">
            <ToolPageLayout
                tool={tool}
                FormComponent={HookForm} // Generic form for SEO tools
                examples={examples}
                faq={faq}
                seoText={`Skyrocket your reach with our free ${tool.slug.replace(/-/g, ' ')}. Optimized for social media SEO.`}
            />

            {/* Conversion Section: Internal Links to Main Tools */}
            <section className="bg-slate-50 py-16 border-t border-slate-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-2xl font-bold text-slate-900">Discover Our Power Tools</h2>
                        <p className="mt-4 text-slate-600">Take your content to the next level with our featured generators.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {mainToolsLinks.map((mTool) => (
                            <Link
                                key={mTool.slug}
                                href={`/${locale}/tools/${mTool.slug}`}
                                className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all group"
                            >
                                <div className="w-12 h-12 bg-brand-50 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform text-brand-600">
                                    <mTool.icon size={24} />
                                </div>
                                <h3 className="font-bold text-slate-900 group-hover:text-brand-600 transition-colors">
                                    {mTool.name}
                                </h3>
                                <p className="mt-2 text-sm text-slate-500">Professional tool for viral results.</p>
                                <div className="mt-4 flex items-center text-brand-600 text-sm font-semibold">
                                    Try now <ArrowRight size={16} className="ml-1 group-hover:translate-x-1 transition-transform" />
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}
