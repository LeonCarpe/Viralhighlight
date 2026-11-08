import { DEFAULT_LOCALE, LOCALES, toLocale, type Locale } from '@/lib/i18n/locales'
import type { BlogLocaleCopy, BlogPostCopy } from './i18n/types'
import en from './i18n/en'
import es from './i18n/es'
import it from './i18n/it'
import pt from './i18n/pt'
import fr from './i18n/fr'
import de from './i18n/de'
import zh from './i18n/zh'
import hi from './i18n/hi'
import ru from './i18n/ru'

// Locale-independent post metadata. Copy lives in lib/blog/i18n/<locale>.ts
export interface BlogPost {
    slug: string
    readTime: number
    publishedAt: string
    coverGradient: string
}

export type LocalizedBlogPost = BlogPost & BlogPostCopy

const BLOG_COPY: Record<Locale, BlogLocaleCopy> = { en, es, it, pt, fr, de, zh, hi, ru }

// Internal links written as /en/... or /es/... point to the reader's locale
const LOCALE_LINK = new RegExp(`\\]\\(/(${LOCALES.join('|')})/`, 'g')

export function getLocalizedPost(post: BlogPost, locale: string): LocalizedBlogPost {
    const target = toLocale(locale)
    const base = en[post.slug] ?? {}
    const localized = BLOG_COPY[target][post.slug] ?? {}
    const content = localized.content ?? base.content ?? ''
    return {
        ...post,
        title: localized.title ?? base.title ?? post.slug,
        excerpt: localized.excerpt ?? base.excerpt ?? '',
        category: localized.category ?? base.category ?? '',
        content: target === DEFAULT_LOCALE ? content : content.replace(LOCALE_LINK, `](/${target}/`),
    }
}

export const blogPosts: BlogPost[] = [
    {
        slug: 'how-to-write-viral-tiktok-hook',
        readTime: 7,
        publishedAt: '2026-03-10',
        coverGradient: 'from-pink-500 to-rose-600',
    },
    {
        slug: 'best-posting-times-instagram-tiktok-2026',
        readTime: 6,
        publishedAt: '2026-03-05',
        coverGradient: 'from-blue-500 to-indigo-600',
    },
    {
        slug: 'instagram-hashtag-strategy-2026',
        readTime: 8,
        publishedAt: '2026-02-28',
        coverGradient: 'from-purple-500 to-pink-600',
    },
    {
        slug: 'caption-writing-guide-get-more-saves-shares',
        readTime: 6,
        publishedAt: '2026-02-20',
        coverGradient: 'from-green-500 to-teal-600',
    },
    {
        slug: 'analyze-competitors-tiktok-instagram',
        readTime: 7,
        publishedAt: '2026-02-12',
        coverGradient: 'from-amber-500 to-orange-600',
    },
    {
        slug: 'youtube-shorts-algorithm-explained-2026',
        readTime: 8,
        publishedAt: '2026-01-30',
        coverGradient: 'from-red-500 to-rose-600',
    },
    {
        slug: 'content-calendar-how-to-plan-social-media',
        readTime: 7,
        publishedAt: '2026-01-20',
        coverGradient: 'from-cyan-500 to-blue-600',
    },
    {
        slug: 'social-media-bio-tips-get-more-followers',
        readTime: 5,
        publishedAt: '2026-01-10',
        coverGradient: 'from-violet-500 to-purple-600',
    },
    {
        slug: 'ai-tools-content-creation-2026',
        readTime: 6,
        publishedAt: '2026-04-15',
        coverGradient: 'from-emerald-500 to-teal-600',
    },
    {
        slug: 'tiktok-vs-instagram-reels-2026',
        readTime: 8,
        publishedAt: '2026-04-20',
        coverGradient: 'from-fuchsia-500 to-purple-600',
    },
    {
        slug: 'faceless-channels-guide-2026',
        readTime: 7,
        publishedAt: '2026-05-01',
        coverGradient: 'from-slate-600 to-slate-800',
    },
    {
        slug: 'youtube-thumbnail-psychology',
        readTime: 6,
        publishedAt: '2026-05-05',
        coverGradient: 'from-red-600 to-orange-500',
    },
    {
        slug: 'quality-vs-quantity-algorithm-2026',
        readTime: 8,
        publishedAt: '2026-05-10',
        coverGradient: 'from-sky-500 to-indigo-600',
    },
    {
        slug: 'monetize-small-audience-10k-followers',
        readTime: 9,
        publishedAt: '2026-05-15',
        coverGradient: 'from-emerald-600 to-green-700',
    },
    {
        slug: 'perfect-tiktok-carousel-anatomy',
        readTime: 5,
        publishedAt: '2026-05-20',
        coverGradient: 'from-pink-600 to-purple-600',
    },
    {
        slug: 'cuantos-hashtags-usar-instagram-2026',
        readTime: 7,
        publishedAt: '2026-07-01',
        coverGradient: 'from-pink-500 to-rose-500',
    },
    {
        slug: 'hashtags-vs-keywords-algoritmo-instagram',
        readTime: 8,
        publishedAt: '2026-07-10',
        coverGradient: 'from-violet-500 to-indigo-600',
    },
    {
        slug: 'como-encontrar-hashtags-de-nicho',
        readTime: 6,
        publishedAt: '2026-07-20',
        coverGradient: 'from-teal-500 to-emerald-600',
    },
    {
        slug: 'viral-hooks-psychology-2026',
        readTime: 7,
        publishedAt: '2026-08-28',
        coverGradient: 'from-violet-600 to-purple-800',
    },
    {
        slug: 'grow-instagram-without-ads-2026',
        readTime: 8,
        publishedAt: '2026-09-02',
        coverGradient: 'from-pink-500 to-rose-700',
    },
    {
        slug: 'tiktok-algorithm-2026-guide',
        readTime: 9,
        publishedAt: '2026-09-08',
        coverGradient: 'from-cyan-500 to-blue-700',
    },
    {
        slug: 'ai-content-authenticity-2026',
        readTime: 8,
        publishedAt: '2026-11-01',
        coverGradient: 'from-indigo-500 to-purple-600',
    },
    {
        slug: 'micro-communities-growth-strategy-2026',
        readTime: 9,
        publishedAt: '2026-11-05',
        coverGradient: 'from-orange-500 to-red-600',
    },
    {
        slug: 'cross-platform-content-repurposing-2026',
        readTime: 10,
        publishedAt: '2026-11-08',
        coverGradient: 'from-green-500 to-emerald-600',
    },
]

export function getBlogPost(slug: string): BlogPost | undefined {
    return blogPosts.find(p => p.slug === slug)
}
