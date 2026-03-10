import { MetadataRoute } from 'next'
import { readdirSync } from 'fs'
import path from 'path'
import { coreToolRegistry } from '@/lib/tools/registry'

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://viralhighlight.com'
const LOCALES = ['en', 'es'] as const

function getAllToolSlugs(): string[] {
    const toolsDir = path.join(process.cwd(), 'app/[locale]/tools')
    try {
        return readdirSync(toolsDir, { withFileTypes: true })
            .filter(entry => entry.isDirectory() && !entry.name.startsWith('[') && !entry.name.startsWith('('))
            .map(entry => entry.name)
    } catch {
        return Object.keys(coreToolRegistry)
    }
}

export default function sitemap(): MetadataRoute.Sitemap {
    const toolSlugs = getAllToolSlugs()

    const staticPages = ['', '/tools', '/pricing', '/blog', '/viral-library', '/privacy', '/terms']
    const entries: MetadataRoute.Sitemap = []

    for (const page of staticPages) {
        for (const locale of LOCALES) {
            entries.push({
                url: `${BASE_URL}/${locale}${page}`,
                lastModified: new Date(),
                changeFrequency: page === '' ? 'weekly' : 'monthly',
                priority: page === '' ? 1.0 : 0.8,
                alternates: {
                    languages: {
                        en: `${BASE_URL}/en${page}`,
                        es: `${BASE_URL}/es${page}`,
                    },
                },
            })
        }
    }

    for (const slug of toolSlugs) {
        for (const locale of LOCALES) {
            entries.push({
                url: `${BASE_URL}/${locale}/tools/${slug}`,
                lastModified: new Date(),
                changeFrequency: 'monthly',
                priority: coreToolRegistry[slug] ? 0.8 : 0.7,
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
