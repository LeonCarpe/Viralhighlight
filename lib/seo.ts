import { getTranslations } from 'next-intl/server'
import { Metadata } from 'next'

const BASE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://www.viralhighlight.com').replace(/\/$/, '')

export async function getToolMetadata(slug: string, locale: string): Promise<Metadata> {
    if (!slug) {
        console.warn('getToolMetadata called without slug')
        return { title: 'ViralHighlight' }
    }

    const i18nKey = slug.replace(/-/g, '_')
    const t = await getTranslations({ locale, namespace: 'tools' })

    let title = t.raw(`${i18nKey}.meta_title` as any)
    let description = t.raw(`${i18nKey}.meta_description` as any)

    if (typeof title !== 'string' || title.includes('.meta_title')) {
        const name = t(`${slug}_name` as any)
        title = `${name} — ViralHighlight`
    }

    if (typeof description !== 'string' || description.includes('.meta_description')) {
        description = t(`${slug}_desc` as any)
    }

    return {
        title,
        description,
        alternates: {
            canonical: `${BASE_URL}/${locale}/tools/${slug}`,
            languages: {
                en: `${BASE_URL}/en/tools/${slug}`,
                es: `${BASE_URL}/es/tools/${slug}`,
                'x-default': `${BASE_URL}/en/tools/${slug}`,
            },
        },
        openGraph: {
            title,
            description,
            url: `${BASE_URL}/${locale}/tools/${slug}`,
            images: [`/api/og?title=${encodeURIComponent(title)}`],
        },
    }
}
