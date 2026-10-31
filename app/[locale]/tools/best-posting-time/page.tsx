import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import BestPostingTimeForm from '@/components/tools/forms/BestPostingTimeForm'
import { toolRegistry } from '@/lib/tools/registry'
import { setRequestLocale, getTranslations } from 'next-intl/server'

export const dynamic = 'force-static'


export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    return getToolMetadata('best-posting-time', locale)
}

export default async function BestPostingTimePage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params;

    const {
        locale
    } = params;

    setRequestLocale(locale);

    const t = await getTranslations('tool_pages.best_posting_time')
    const tool = toolRegistry['best-posting-time']

    const examples = t.raw('examples') as string[]

    const faq = t.raw('faq') as { q: string; a: string }[]

    const seoText = t('seo_text')

    // Omit non-serializable fields for the Client Component
    const serializableTool = toolRegistry['best-posting-time']

    return (
        <ToolPageLayout
            tool={serializableTool}
            FormComponent={BestPostingTimeForm}
            examples={examples}
            faq={faq}
            seoText={seoText}
        />
    )
}
