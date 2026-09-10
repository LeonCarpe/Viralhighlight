import { coreToolRegistry } from './lib/tools/registry.js'
import { seoToolRegistry } from './lib/tools/seo_registry.js'
import { readdirSync } from 'fs'
import path from 'path'

const BASE_URL = 'https://viralhighlight.com'
const LOCALES = ['en', 'es']
const NOW = new Date().toISOString()

function getAllToolSlugs() {
    const toolsDir = path.join(process.cwd(), 'app/[locale]/tools')
    let fsSlugs = []
    try {
        fsSlugs = readdirSync(toolsDir, { withFileTypes: true })
            .filter(e => e.isDirectory() && !e.name.startsWith('[') && !e.name.startsWith('('))
            .map(e => e.name)
    } catch {
    }

    const allSlugs = Array.from(new Set([
        ...fsSlugs,
        ...Object.keys(coreToolRegistry || {}),
        ...Object.keys(seoToolRegistry || {}),
    ]))

    return allSlugs
}

function urlEntries(pagePath, changefreq, priority) {
    return LOCALES.map(currentLoc => {
        const alternates = LOCALES.map(
            loc => `    <xhtml:link rel="alternate" hreflang="${loc}" href="${BASE_URL}/${loc}${pagePath}"/>`
        ).join('\n')
        const xDefault = `    <xhtml:link rel="alternate" hreflang="x-default" href="${BASE_URL}/en${pagePath}"/>`

        return [
            '  <url>',
            `    <loc>${BASE_URL}/${currentLoc}${pagePath}</loc>`,
            `    <lastmod>${NOW}</lastmod>`,
            `    <changefreq>${changefreq}</changefreq>`,
            `    <priority>${priority}</priority>`,
            alternates,
            xDefault,
            '  </url>',
        ].join('\n')
    }).join('\n')
}

const toolSlugs = getAllToolSlugs()

const staticPages = [
    { path: '',               changefreq: 'weekly',  priority: 1.0 },
    { path: '/tools',         changefreq: 'weekly',  priority: 0.9 },
    { path: '/pricing',       changefreq: 'monthly', priority: 0.8 },
    { path: '/blog',          changefreq: 'monthly', priority: 0.7 },
    { path: '/viral-library', changefreq: 'monthly', priority: 0.7 },
    { path: '/privacy',       changefreq: 'yearly',  priority: 0.3 },
    { path: '/terms',         changefreq: 'yearly',  priority: 0.3 },
]

const entries = []

for (const { path: p, changefreq, priority } of staticPages) {
    entries.push(urlEntries(p, changefreq, priority))
}

for (const slug of toolSlugs) {
    const priority = (coreToolRegistry && coreToolRegistry[slug]) ? 0.8 : 0.7
    entries.push(urlEntries(`/tools/${slug}`, 'monthly', priority))
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>`

console.log(xml)
