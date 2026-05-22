const BASE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://www.viralhighlight.com').replace(/\/$/, '')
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
        inLanguage: ['en', 'es'],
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
            'Viral Radar — competitor account analysis',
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
                priceSpecification: {
                    '@type': 'UnitPriceSpecification',
                    price: '2.99',
                    priceCurrency: 'EUR',
                    unitCode: 'MON',
                },
                description: '1,000 AI credits per month, priority generation, full history',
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
        inLanguage: ['en', 'es'],
        isAccessibleForFree: true,
        featureList: featureList ?? [
            'AI-powered content generation',
            'Supports TikTok, Instagram, and YouTube',
            'Free plan with 50 monthly credits',
            'Available in English and Spanish',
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
                priceSpecification: {
                    '@type': 'UnitPriceSpecification',
                    price: '2.99',
                    priceCurrency: 'EUR',
                    unitCode: 'MON',
                },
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
    const isEs = locale === 'es'
    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        name: isEs ? `Cómo usar ${toolName}` : `How to use ${toolName}`,
        description: toolDescription,
        inLanguage: locale,
        step: isEs
            ? [
                { '@type': 'HowToStep', position: 1, name: 'Describe tu nicho', text: 'Escribe el nicho o tema de tu contenido, como fitness, finanzas o viajes.' },
                { '@type': 'HowToStep', position: 2, name: 'Elige tu plataforma', text: 'Selecciona la red social: TikTok, Instagram, YouTube u otra.' },
                { '@type': 'HowToStep', position: 3, name: 'Genera con IA', text: 'Haz clic en Generar para obtener resultados personalizados con inteligencia artificial en segundos.' },
                { '@type': 'HowToStep', position: 4, name: 'Copia y usa', text: 'Copia el resultado que más te guste y úsalo en tu próxima publicación o vídeo.' },
            ]
            : [
                { '@type': 'HowToStep', position: 1, name: 'Describe your niche', text: 'Enter your content niche or topic, such as fitness, finance, or travel.' },
                { '@type': 'HowToStep', position: 2, name: 'Choose your platform', text: 'Select your social network: TikTok, Instagram, YouTube, or another.' },
                { '@type': 'HowToStep', position: 3, name: 'Generate with AI', text: 'Click Generate to receive AI-powered personalized results in seconds.' },
                { '@type': 'HowToStep', position: 4, name: 'Copy and use', text: 'Copy your favorite result and use it in your next post or video.' },
            ],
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
        inLanguage: locale,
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
