import { readdirSync } from 'fs'
import path from 'path'
import { coreToolRegistry } from '@/lib/tools/registry'
import { seoToolRegistry } from '@/lib/tools/seo_registry'
import { blogPosts } from '@/lib/blog/posts'
import { DEFAULT_LOCALE, LOCALES, LOCALE_TAGS } from '@/lib/i18n/locales'

// Static generation — sitemap is rebuilt at deploy time, not on every request
export const dynamic = 'force-static'

const BASE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://viralhighlight.com').replace(/\/$/, '')
// Reflects when we last updated the site structure (canonical + www consolidation)
const CORE_LASTMOD = '2026-05-22'
// SEO variant tools have stable content — lower crawl priority
const SEO_TOOL_LASTMOD = '2026-01-15'

function getAllToolSlugs(): string[] {
    const toolsDir = path.join(process.cwd(), 'app/[locale]/tools')
    let fsSlugs: string[] = []
    try {
        fsSlugs = readdirSync(toolsDir, { withFileTypes: true })
            .filter(e => e.isDirectory() && !e.name.startsWith('[') && !e.name.startsWith('('))
            .map(e => e.name)
    } catch {
        // Fallback if directory read fails
    }

    // Merge filesystem slugs with registry slugs to ensure all tools are included
    const allSlugs = Array.from(new Set([
        ...fsSlugs,
        ...Object.keys(coreToolRegistry),
        ...Object.keys(seoToolRegistry),
    ]))

    return allSlugs
}

function escapeXml(unsafe: string): string {
    return unsafe.replace(/[<>&'"]/g, (c) => {
        switch (c) {
            case '<': return '&lt;';
            case '>': return '&gt;';
            case '&': return '&amp;';
            case '\'': return '&apos;';
            case '"': return '&quot;';
        }
        return c;
    });
}

function urlEntries(pagePath: string, changefreq: string, priority: number, lastmod: string): string {
    const escapedPath = escapeXml(pagePath)
    return LOCALES.map(currentLoc => {
        const alternates = LOCALES.map(
            loc => `    <xhtml:link rel="alternate" hreflang="${LOCALE_TAGS[loc]}" href="${BASE_URL}/${loc}${escapedPath}"/>`
        ).join('\n')
        const xDefault = `    <xhtml:link rel="alternate" hreflang="x-default" href="${BASE_URL}/${DEFAULT_LOCALE}${escapedPath}"/>`

        return [
            '  <url>',
            `    <loc>${BASE_URL}/${currentLoc}${escapedPath}</loc>`,
            `    <lastmod>${lastmod}</lastmod>`,
            `    <changefreq>${changefreq}</changefreq>`,
            `    <priority>${priority}</priority>`,
            alternates,
            xDefault,
            '  </url>',
        ].join('\n')
    }).join('\n')
}

export async function GET() {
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

    const entries: string[] = []

    for (const { path: p, changefreq, priority } of staticPages) {
        entries.push(urlEntries(p, changefreq, priority, CORE_LASTMOD))
    }

    for (const slug of toolSlugs) {
        const isCore = !!coreToolRegistry[slug]
        const priority = isCore ? 0.8 : 0.5
        const lastmod = isCore ? CORE_LASTMOD : SEO_TOOL_LASTMOD
        entries.push(urlEntries(`/tools/${slug}`, 'monthly', priority, lastmod))
    }

    for (const post of blogPosts) {
        entries.push(urlEntries(`/blog/${post.slug}`, 'yearly', 0.6, post.publishedAt))
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>`

    return new Response(xml, {
        headers: {
            'Content-Type': 'application/xml; charset=utf-8',
            'Cache-Control': 'public, max-age=3600',
        },
    })
}
