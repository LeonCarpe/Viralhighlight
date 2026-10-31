import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import TitleGeneratorForm from '@/components/tools/forms/TitleGeneratorForm'
import { toolRegistry } from '@/lib/tools/registry'
import { setRequestLocale, getTranslations } from 'next-intl/server'

export const dynamic = 'force-static'


export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    return getToolMetadata('title-generator', locale)
}

export default async function TitleGeneratorPage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params;

    const {
        locale
    } = params;

    setRequestLocale(locale);

    const t = await getTranslations('tool_pages.title_generator')
    // Omit non-serializable fields for the Client Component
    const serializableTool = toolRegistry['title-generator']

    const examples = t.raw('examples') as string[]

    const faq = t.raw('faq') as { q: string; a: string }[]

    const seoText = t('seo_text')

    return (
        <ToolPageLayout
            tool={serializableTool}
            FormComponent={TitleGeneratorForm}
            examples={examples}
            faq={faq}
            seoText={seoText}
        />
    )
}
