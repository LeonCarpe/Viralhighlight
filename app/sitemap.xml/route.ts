import { readdirSync } from 'fs'
import path from 'path'
import { coreToolRegistry } from '@/lib/tools/registry'

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://viralhighlight.com'
const LOCALES = ['en', 'es'] as const
const NOW = new Date().toISOString()

function getAllToolSlugs(): string[] {
    const toolsDir = path.join(process.cwd(), 'app/[locale]/tools')
    try {
        return readdirSync(toolsDir, { withFileTypes: true })
            .filter(e => e.isDirectory() && !e.name.startsWith('[') && !e.name.startsWith('('))
            .map(e => e.name)
    } catch {
        return Object.keys(coreToolRegistry)
    }
}

function url(loc: string, changefreq: string, priority: number) {
    return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${NOW}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`
}

export async function GET() {
    const toolSlugs = getAllToolSlugs()

    const staticPages = [
        { path: '',              changefreq: 'weekly',  priority: 1.0 },
        { path: '/tools',        changefreq: 'weekly',  priority: 0.9 },
        { path: '/pricing',      changefreq: 'monthly', priority: 0.8 },
        { path: '/blog',         changefreq: 'monthly', priority: 0.7 },
        { path: '/viral-library',changefreq: 'monthly', priority: 0.7 },
        { path: '/privacy',      changefreq: 'yearly',  priority: 0.3 },
        { path: '/terms',        changefreq: 'yearly',  priority: 0.3 },
    ]

    const urls: string[] = []

    for (const { path: p, changefreq, priority } of staticPages) {
        for (const locale of LOCALES) {
            urls.push(url(`${BASE_URL}/${locale}${p}`, changefreq, priority))
        }
    }

    for (const slug of toolSlugs) {
        const priority = coreToolRegistry[slug] ? 0.8 : 0.7
        for (const locale of LOCALES) {
            urls.push(url(`${BASE_URL}/${locale}/tools/${slug}`, 'monthly', priority))
        }
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`

    return new Response(xml, {
        headers: {
            'Content-Type': 'application/xml; charset=utf-8',
            'Cache-Control': 'public, max-age=3600',
        },
    })
}
