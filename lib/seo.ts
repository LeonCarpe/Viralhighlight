import { getTranslations } from 'next-intl/server'
import { Metadata } from 'next'
import { alternateLanguages } from '@/lib/i18n/locales'

const BASE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://viralhighlight.com').replace(/\/$/, '')

export async function getToolMetadata(slug: string, locale: string): Promise<Metadata> {
    if (!slug) {
        console.warn('getToolMetadata called without slug')
        return { title: 'ViralHighlight' }
    }

    const i18nKey = slug.replace(/-/g, '_')
    const t = await getTranslations({ locale, namespace: 'tools' })

    let title = t.raw(`${i18nKey}.meta_title` as any)
    let description = t.raw(`${i18nKey}.meta_description` as any)

    // Flat SEO entries are either strings (`<slug>_name`) or objects (`<slug>_name.name`)
    const flat = (key: string, field: string): string => {
        const value = t.has(key as any) ? t.raw(key as any) : undefined
        if (typeof value === 'string') return t(key as any)
        if (value && typeof value === 'object' && field in value) return t(`${key}.${field}` as any)
        return ''
    }

    if (typeof title !== 'string' || title.includes('.meta_title')) {
        const name = flat(`${slug}_name`, 'name') || flat(i18nKey, 'name') || slug.replace(/-/g, ' ')
        title = `${name} — ViralHighlight`
    }

    // The root layout title template already appends "| ViralHighlight"
    title = title.replace(/\s*[|—–-]\s*ViralHighlight\s*$/i, '')

    if (typeof description !== 'string' || description.includes('.meta_description')) {
        description = flat(`${slug}_desc`, 'description') || flat(i18nKey, 'description')
    }

    return {
        title,
        description,
        alternates: {
            canonical: `${BASE_URL}/${locale}/tools/${slug}`,
            languages: alternateLanguages(BASE_URL, `/tools/${slug}`),
        },
        openGraph: {
            title,
            description,
            url: `${BASE_URL}/${locale}/tools/${slug}`,
            images: [`/api/og?title=${encodeURIComponent(title)}`],
        },
    }
}
