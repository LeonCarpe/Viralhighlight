import { getTranslations } from 'next-intl/server'
import type { ToolConfig } from './registry'

// Shared copy for the templated SEO tool pages; text lives in messages under generic_tool_page.*
export type GenericCopyVariant = 'seo' | 'basic' | 'basic_auto'

export interface GenericToolCopy {
    examples: string[]
    faq: { q: string; a: string }[]
    seoText: string
}

function titleCase(slug: string): string {
    return slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
}

// Tool names live under tools.<key>.name, tools.<slug>_name (flat SEO entries) or not at all.
// Some SEO pages have no registry entry, so a bare slug is accepted too.
export async function getToolName(locale: string, tool: ToolConfig | string): Promise<string> {
    const t = await getTranslations({ locale, namespace: 'tools' })
    const slug = typeof tool === 'string' ? tool : tool.slug
    const key = typeof tool === 'string'
        ? slug.replace(/-/g, '_')
        : tool.nameKey.replace(/^tools\./, '').replace(/\.name$/, '')
    for (const candidate of [`${key}.name`, key, `${slug}_name`]) {
        if (t.has(candidate) && typeof t.raw(candidate) === 'string') return t(candidate)
    }
    return titleCase(slug)
}

export async function getGenericToolCopy(
    locale: string,
    tool: ToolConfig | string,
    variant: GenericCopyVariant,
): Promise<GenericToolCopy> {
    const t = await getTranslations({ locale, namespace: 'generic_tool_page' })
    const group = variant === 'seo' ? 'seo' : 'basic'
    const name = await getToolName(locale, tool)
    return {
        examples: t.raw(`${group}.examples`) as string[],
        faq: t.raw(`${group}.faq`) as { q: string; a: string }[],
        seoText: t(variant === 'basic_auto' ? 'basic.seo_text_auto' : `${group}.seo_text`, { tool: name }),
    }
}
