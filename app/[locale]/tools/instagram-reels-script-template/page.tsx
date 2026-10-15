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

    const examples = [
        "🎣 HOOK: 'I gained 10,000 followers in 30 days doing this one thing every morning.' | BODY: Share the specific routine step-by-step, show the before/after in numbers. | CTA: 'Save this and try it for 7 days — then tell me the results.'",
        "🎣 HOOK: 'Nobody told me this about [niche topic] and I wasted 6 months.' | BODY: Reveal the mistake, explain why it happens, give the correct approach. | CTA: 'Follow for more honest takes — I post every week.'",
        "🎣 HOOK: '3 signs you're doing [niche thing] wrong (most people make #2).' | BODY: List each sign with a short explanation. | CTA: 'Which one are you guilty of? Drop it in the comments.'",
    ]

    const faq = [
        {
            q: "What is an Instagram Reels script template?",
            a: "It's a structured framework for your Reel: hook (first 2–3 seconds), body (the core value), and CTA (what to do next). This structure maximizes retention because viewers know what to expect and stay to get the payoff.",
        },
        {
            q: "How long should an Instagram Reels script be?",
            a: "For maximum reach, aim for 15–30 seconds (roughly 60–90 words when spoken). Reels under 30 seconds have the highest average completion rate, which is the #1 signal the algorithm uses to push content to new audiences.",
        },
        {
            q: "Do I need to follow the script exactly?",
            a: "No — use it as a framework. Add your personality, change the examples to fit your story, and keep your natural tone. The template gives you the proven structure; you provide the authentic voice.",
        },
        {
            q: "What makes a good Reels hook?",
            a: "A good hook creates an open loop in the first 2 seconds — something the brain can't ignore. Questions, bold claims, counterintuitive statements, or a 'wait for it' visual all work. Never start with 'Hey guys' or 'In this video'.",
        },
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
                seoText="The difference between a Reel that gets 500 views and one that gets 500,000 is almost always the script structure — not the production quality. Instagram's algorithm measures completion rate above everything else. If viewers watch all the way through, the Reel gets pushed to new audiences. This means your hook must stop the scroll, your body must deliver on the hook's promise, and your CTA must create a reason to interact. Use this template as a repeatable system: test different hook styles, keep the body under 30 seconds, and always end with a question or a save prompt."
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
    )
}
