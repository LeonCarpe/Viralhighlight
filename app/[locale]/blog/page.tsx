import { Metadata } from 'next'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { blogPosts, getLocalizedPost } from '@/lib/blog/posts'
import { BreadcrumbListJsonLd } from '@/components/JsonLd'
import { Clock, ArrowRight } from 'lucide-react'

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params

    const { locale } = params

    const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://www.viralhighlight.com'
    return {
        title: 'Blog — Social Media Growth Strategies & Tips | ViralHighlight',
        description:
            'Guides, strategies, and tips for growing on TikTok, Instagram, and YouTube. Hook writing, hashtag strategy, content planning, and more.',
        alternates: {
            canonical: `${BASE_URL}/${locale}/blog`,
            languages: { en: `${BASE_URL}/en/blog`, es: `${BASE_URL}/es/blog` },
        },
    }
}

export default async function BlogPage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params

    const { locale } = params

    const isEs = locale === 'es'
    const featured = getLocalizedPost(blogPosts[0], locale)
    const rest = blogPosts.slice(1).map(p => getLocalizedPost(p, locale))

    const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://www.viralhighlight.com'

    return (
        <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950">
            <BreadcrumbListJsonLd
                items={[
                    { name: isEs ? 'Inicio' : 'Home', url: `${BASE_URL}/${locale}` },
                    { name: 'Blog', url: `${BASE_URL}/${locale}/blog` },
                ]}
            />
            <Navbar />
            <main className="flex-grow">
                {/* Header */}
                <div className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 py-16">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6">
                        <div className="max-w-2xl">
                            <p className="text-sm font-bold uppercase tracking-widest text-brand-600 mb-3">Blog</p>
                            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
                                {isEs ? 'Crece más rápido en redes sociales' : 'Grow faster on social media'}
                            </h1>
                            <p className="mt-4 text-xl text-slate-600 dark:text-slate-400">
                                {isEs
                                    ? 'Estrategias probadas para creadores de TikTok, Instagram y YouTube.'
                                    : 'Proven strategies for TikTok, Instagram, and YouTube creators.'}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
                    {/* Featured post */}
                    <Link
                        href={`/${locale}/blog/${featured.slug}`}
                        className="group mb-16 grid gap-0 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm hover:shadow-md transition-shadow lg:grid-cols-2"
                    >
                        <div
                            className={`flex items-center justify-center bg-gradient-to-br ${featured.coverGradient} p-16 min-h-[220px]`}
                        >
                            <span className="text-6xl font-black text-white/20 uppercase tracking-tighter leading-none text-center">
                                {featured.category}
                            </span>
                        </div>
                        <div className="flex flex-col justify-center p-8">
                            <span className="text-xs font-bold uppercase tracking-widest text-brand-600 mb-3">
                                {featured.category}
                            </span>
                            <h2 className="text-2xl font-bold text-slate-900 dark:text-white group-hover:text-brand-600 transition-colors">
                                {featured.title}
                            </h2>
                            <p className="mt-3 text-slate-500 dark:text-slate-400 line-clamp-3">{featured.excerpt}</p>
                            <div className="mt-6 flex items-center gap-4 text-sm text-slate-400">
                                <span className="flex items-center gap-1.5">
                                    <Clock size={14} /> {featured.readTime} {isEs ? 'min de lectura' : 'min read'}
                                </span>
                                <span>
                                    {new Date(featured.publishedAt).toLocaleDateString(isEs ? 'es-ES' : 'en-US', {
                                        month: 'short',
                                        day: 'numeric',
                                        year: 'numeric',
                                    })}
                                </span>
                            </div>
                            <div className="mt-4 flex items-center gap-1 text-brand-600 font-semibold text-sm">
                                {isEs ? 'Leer artículo' : 'Read article'}{' '}
                                <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform ml-1" />
                            </div>
                        </div>
                    </Link>

                    {/* Post grid */}
                    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                        {rest.map(post => (
                            <Link
                                key={post.slug}
                                href={`/${locale}/blog/${post.slug}`}
                                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm hover:shadow-md transition-shadow"
                            >
                                <div
                                    className={`flex items-center justify-center bg-gradient-to-br ${post.coverGradient} p-10 h-36`}
                                >
                                    <span className="text-3xl font-black text-white/20 uppercase tracking-tighter">
                                        {post.category}
                                    </span>
                                </div>
                                <div className="flex flex-col flex-1 p-6">
                                    <span className="text-xs font-bold uppercase tracking-widest text-brand-600 mb-2">
                                        {post.category}
                                    </span>
                                    <h2 className="font-bold text-slate-900 dark:text-white group-hover:text-brand-600 transition-colors line-clamp-2">
                                        {post.title}
                                    </h2>
                                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 line-clamp-2 flex-1">
                                        {post.excerpt}
                                    </p>
                                    <div className="mt-4 flex items-center gap-3 text-xs text-slate-400">
                                        <span className="flex items-center gap-1">
                                            <Clock size={12} /> {post.readTime} min
                                        </span>
                                        <span>
                                            {new Date(post.publishedAt).toLocaleDateString(isEs ? 'es-ES' : 'en-US', {
                                                month: 'short',
                                                day: 'numeric',
                                                year: 'numeric',
                                            })}
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    )
}
