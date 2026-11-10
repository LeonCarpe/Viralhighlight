import { useTranslations } from 'next-intl'
import { LOCALES, LOCALE_TAGS, toLocale } from '@/lib/i18n/locales'
const BASE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://viralhighlight.com').replace(/\/$/, '')
const LOGO_URL = `${BASE_URL}/img/Logo.png`

export function OrganizationJsonLd() {
    const t = useTranslations('json_ld')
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
        description: t('org_description'),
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
    const t = useTranslations('json_ld')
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
            t('feature_hooks'),
            t('feature_video_ideas'),
            t('feature_scripts'),
            t('feature_captions'),
            t('feature_hashtags'),
            t('feature_bios'),
            t('feature_titles'),
            t('feature_trends'),
            t('feature_library'),
            t('feature_niche_finder'),
            t('feature_engagement'),
        ],
        offers: [
            {
                '@type': 'Offer',
                name: t('free_plan'),
                price: '0',
                priceCurrency: 'EUR',
                description: t('free_plan_description'),
            },
            {
                '@type': 'Offer',
                name: t('pro_plan'),
                price: '2.99',
                priceCurrency: 'EUR',
                description: t('pro_plan_description'),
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
    const t = useTranslations('web_application')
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
            t('ai_powered_content_generation'),
            t('supports_platforms'),
            t('free_plan_with_credits'),
            t('available_languages'),
            t('copy_results_one_click'),
        ],
        offers: [
            {
                '@type': 'Offer',
                name: t('offer_free_name'),
                price: '0',
                priceCurrency: 'EUR',
                description: t('free_offer_description'),
            },
            {
                '@type': 'Offer',
                name: t('offer_pro_name'),
                price: '2.99',
                priceCurrency: 'EUR',
                description: t('pro_offer_description'),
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
