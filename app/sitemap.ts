import { MetadataRoute } from 'next'
import { coreToolRegistry } from '@/lib/tools/registry'

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://viralhighlight.com'
const LOCALES = ['en', 'es'] as const

// SEO tool slugs — kept here to avoid server-only imports in sitemap
const SEO_TOOL_SLUGS = [
    // TikTok
    'tiktok-hook-generator', 'tiktok-caption-generator', 'tiktok-title-generator',
    'tiktok-hashtag-generator', 'tiktok-bio-ideas', 'tiktok-username-generator',
    'tiktok-video-ideas', 'tiktok-video-script-template', 'tiktok-content-calendar',
    'tiktok-questions-for-engagement',
    // Instagram
    'instagram-hook-generator', 'instagram-caption-generator', 'instagram-title-generator',
    'instagram-hashtag-generator', 'instagram-bio-ideas', 'instagram-username-generator',
    'instagram-video-ideas', 'instagram-video-script-template', 'instagram-content-calendar',
    'instagram-questions-for-engagement',
    // YouTube Shorts
    'youtube-shorts-hook-generator', 'youtube-shorts-caption-generator', 'youtube-shorts-title-generator',
    'youtube-shorts-hashtag-generator', 'youtube-shorts-bio-ideas', 'youtube-shorts-username-generator',
    'youtube-shorts-video-ideas', 'youtube-shorts-video-script-template', 'youtube-shorts-content-calendar',
    'youtube-shorts-questions-for-engagement',
    // Twitter / X
    'twitter-hook-generator', 'twitter-caption-generator', 'twitter-hashtag-generator',
    'twitter-bio-ideas', 'twitter-username-generator', 'twitter-video-ideas',
    'twitter-video-script-template', 'twitter-content-calendar', 'twitter-questions-for-engagement',
    // Facebook
    'facebook-hook-generator', 'facebook-caption-generator', 'facebook-hashtag-generator',
    'facebook-bio-ideas', 'facebook-username-generator', 'facebook-video-ideas',
    'facebook-video-script-template', 'facebook-content-calendar', 'facebook-questions-for-engagement',
    // LinkedIn
    'linkedin-hook-generator', 'linkedin-caption-generator', 'linkedin-hashtag-generator',
    'linkedin-bio-ideas', 'linkedin-username-generator', 'linkedin-article-ideas',
    'linkedin-content-calendar', 'linkedin-questions-for-engagement',
    // Pinterest
    'pinterest-hook-generator', 'pinterest-caption-generator', 'pinterest-hashtag-generator',
    'pinterest-bio-ideas', 'pinterest-username-generator', 'pinterest-video-ideas',
    'pinterest-video-script-template', 'pinterest-content-calendar', 'pinterest-questions-for-engagement',
    // Specialist / Niche
    'tiktok-viral-hooks', 'aesthetic-instagram-captions', 'youtube-shorts-clickbait-titles',
    'trending-tiktok-hashtags-today', 'instagram-bio-for-business', 'youtube-shorts-gaming-ideas',
    'faceless-tiktok-account-ideas', 'instagram-reels-script-template', 'tiktok-30-day-challenge-ideas',
    'instagram-story-poll-ideas', 'youtube-shorts-motivation-ideas', 'tiktok-captions-for-couples',
    'instagram-fitness-hashtags', 'youtube-finance-video-titles', 'tiktok-pov-ideas',
    'travel-instagram-captions', 'tiktok-meme-ideas', 'tech-review-script-template',
    'b2b-instagram-content-strategy', 'real-estate-tiktok-hooks', 'food-blogger-hashtags-instagram',
    'youtube-vlog-titles', 'anime-edit-tiktok-captions', 'wedding-instagram-bio',
    'youtube-shorts-algorithm-titles', 'tiktok-ideas-for-small-business', 'aesthetic-modeling-usernames',
    'tiktok-dance-trends', 'true-crime-script-template', 'instagram-q&a-ideas',
    'day-in-the-life-tiktok-ideas', 'outfit-check-captions', 'unboxing-video-hooks',
    'beauty-routine-tiktok-ideas',
    // Extra SEO pages that have custom page.tsx
    'trending-hashtag-finder',
]

export default function sitemap(): MetadataRoute.Sitemap {
    const now = new Date()
    const entries: MetadataRoute.Sitemap = []

    // Static pages
    const staticPaths = [
        { path: '', priority: 1.0, changeFrequency: 'weekly' as const },
        { path: '/tools', priority: 0.9, changeFrequency: 'weekly' as const },
        { path: '/pricing', priority: 0.8, changeFrequency: 'monthly' as const },
        { path: '/blog', priority: 0.7, changeFrequency: 'weekly' as const },
        { path: '/viral-library', priority: 0.7, changeFrequency: 'weekly' as const },
    ]

    for (const locale of LOCALES) {
        for (const { path, priority, changeFrequency } of staticPaths) {
            entries.push({
                url: `${BASE_URL}/${locale}${path}`,
                lastModified: now,
                changeFrequency,
                priority,
                alternates: {
                    languages: {
                        en: `${BASE_URL}/en${path}`,
                        es: `${BASE_URL}/es${path}`,
                    },
                },
            })
        }
    }

    // Core tools (19)
    const coreToolSlugs = Object.keys(coreToolRegistry)
    for (const locale of LOCALES) {
        for (const slug of coreToolSlugs) {
            entries.push({
                url: `${BASE_URL}/${locale}/tools/${slug}`,
                lastModified: now,
                changeFrequency: 'monthly',
                priority: 0.8,
                alternates: {
                    languages: {
                        en: `${BASE_URL}/en/tools/${slug}`,
                        es: `${BASE_URL}/es/tools/${slug}`,
                    },
                },
            })
        }
    }

    // SEO tools (100+)
    for (const locale of LOCALES) {
        for (const slug of SEO_TOOL_SLUGS) {
            entries.push({
                url: `${BASE_URL}/${locale}/tools/${slug}`,
                lastModified: now,
                changeFrequency: 'monthly',
                priority: 0.7,
                alternates: {
                    languages: {
                        en: `${BASE_URL}/en/tools/${slug}`,
                        es: `${BASE_URL}/es/tools/${slug}`,
                    },
                },
            })
        }
    }

    return entries
}
