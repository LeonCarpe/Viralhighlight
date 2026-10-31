import { useTranslations } from 'next-intl'
import { LOCALES, LOCALE_TAGS, toLocale } from '@/lib/i18n/locales'
const BASE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://viralhighlight.com').replace(/\/$/, '')
const LOGO_URL = `${BASE_URL}/img/Logo.png`

export function OrganizationJsonLd() {
    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'ViralHighlight',
        url: BASE_URL,
        logo: {
            '@type': 'ImageObject',
            url: LOGO_URL,
            width: 512,
            height: 512,
        },
        description: 'AI-powered content creation tools for social media creators. Generate hooks, scripts, captions, hashtags, and video ideas for TikTok, Instagram, and YouTube.',
        email: 'hola@viralhighlight.com',
        foundingDate: '2024',
        contactPoint: {
            '@type': 'ContactPoint',
            contactType: 'customer support',
            email: 'hola@viralhighlight.com',
            availableLanguage: ['English', 'Spanish'],
        },
        // Add social profile URLs here when available
        sameAs: [],
    }

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
    )
}

export function SoftwareApplicationJsonLd() {
    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'ViralHighlight',
        url: BASE_URL,
        applicationCategory: 'SocialNetworkingApplication',
        operatingSystem: 'Any (web-based)',
        description: 'AI-powered content creation platform for social media creators. Generate hooks, scripts, captions, hashtags, video ideas, and bios for TikTok, Instagram, and YouTube — free plan available.',
        inLanguage: LOCALES.map(locale => LOCALE_TAGS[locale]),
        isAccessibleForFree: true,
        featureList: [
            'AI Hook Generator — 15 viral hook frameworks',
            'Video Ideas Generator — 12 viral content formats',
            'Script Generator — full video scripts with hooks and CTAs',
            'Caption Generator — captions optimized for saves and shares',
            'Hashtag Generator — niche-targeted hashtag sets',
            'Bio Generator — high-converting social media bios',
            'Title Generator — click-optimized YouTube and TikTok titles',
            'Viral Trend Detector — AI-powered trend signals by niche',
            'Viral Library — browse proven viral post patterns',
            'Niche Finder — evaluate niche viability and monetization',
            'Engagement Calculator — predict content performance',
        ],
        offers: [
            {
                '@type': 'Offer',
                name: 'Free Plan',
                price: '0',
                priceCurrency: 'EUR',
                description: '50 free AI credits per month, access to all tools',
            },
            {
                '@type': 'Offer',
                name: 'Pro Plan',
                price: '2.99',
                priceCurrency: 'EUR',
                description: '1,000 AI credits per month, priority generation, full history — billed monthly',
            },
        ],
        publisher: {
            '@type': 'Organization',
            name: 'ViralHighlight',
            url: BASE_URL,
            logo: { '@type': 'ImageObject', url: LOGO_URL },
        },
    }

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
    )
}

export function WebApplicationJsonLd({ name, description, url, featureList }: {
    name: string
    description: string
    url: string
    featureList?: string[]
}) {
    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name,
        description,
        url,
        applicationCategory: 'UtilityApplication',
        operatingSystem: 'Any',
        inLanguage: LOCALES.map(locale => LOCALE_TAGS[locale]),
        isAccessibleForFree: true,
        featureList: featureList ?? [
            'AI-powered content generation',
            'Supports TikTok, Instagram, and YouTube',
            'Free plan with 50 monthly credits',
            `Available in ${LOCALES.length} languages`,
            'Copy results with one click',
        ],
        offers: [
            {
                '@type': 'Offer',
                name: 'Free',
                price: '0',
                priceCurrency: 'EUR',
                description: '50 free AI credits per month',
            },
            {
                '@type': 'Offer',
                name: 'Pro',
                price: '2.99',
                priceCurrency: 'EUR',
                description: '1,000 AI credits per month',
            },
        ],
        publisher: {
            '@type': 'Organization',
            name: 'ViralHighlight',
            url: BASE_URL,
        },
    }

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
    )
}

export function FAQPageJsonLd({ faqs }: { faqs: { q: string; a: string }[] }) {
    if (!faqs || faqs.length === 0) return null

    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map(f => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: {
                '@type': 'Answer',
                text: f.a,
            },
        })),
    }

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
    )
}

export function BreadcrumbListJsonLd({ items }: { items: { name: string; url: string }[] }) {
    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: items.map((item, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: item.name,
            item: item.url,
        })),
    }

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
    )
}

export function HowToJsonLd({ toolName, toolDescription, locale = 'en' }: {
    toolName: string
    toolDescription: string
    locale?: string
}) {
    const t = useTranslations('howto')
    const steps = ['niche', 'platform', 'generate', 'copy'] as const
    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        name: t('name', { tool: toolName }),
        description: toolDescription,
        inLanguage: LOCALE_TAGS[toLocale(locale)],
        step: steps.map((step, i) => ({
            '@type': 'HowToStep',
            position: i + 1,
            name: t(`steps.${step}.name`),
            text: t(`steps.${step}.text`),
        })),
        tool: {
            '@type': 'HowToTool',
            name: 'ViralHighlight',
            url: BASE_URL,
        },
    }

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
    )
}

export function ArticleJsonLd({ title, description, publishedAt, url, locale }: {
    title: string
    description: string
    publishedAt: string
    url: string
    locale: string
}) {
    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: title,
        description,
        datePublished: publishedAt,
        dateModified: publishedAt,
        inLanguage: LOCALE_TAGS[toLocale(locale)],
        mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': url,
        },
        author: {
            '@type': 'Organization',
            name: 'ViralHighlight',
            url: BASE_URL,
            logo: {
                '@type': 'ImageObject',
                url: LOGO_URL,
                width: 512,
                height: 512,
            },
        },
        publisher: {
            '@type': 'Organization',
            name: 'ViralHighlight',
            url: BASE_URL,
            logo: {
                '@type': 'ImageObject',
                url: LOGO_URL,
                width: 512,
                height: 512,
            },
        },
        image: {
            '@type': 'ImageObject',
            url: LOGO_URL,
            width: 512,
            height: 512,
        },
    }

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
    )
}
