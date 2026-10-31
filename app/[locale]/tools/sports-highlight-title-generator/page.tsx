import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import { getGenericToolCopy } from '@/lib/tools/generic-copy'
import TitleGeneratorForm from '@/components/tools/forms/TitleGeneratorForm'
import { toolRegistry } from '@/lib/tools/registry'
import { setRequestLocale } from 'next-intl/server'

export const dynamic = 'force-static'

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    return getToolMetadata('sports-highlight-title-generator', locale)
}

export default async function GeneratedToolPage(props: { params: Promise<{ locale: string }> }) {
    const { locale } = await props.params

    setRequestLocale(locale)
    const tool = toolRegistry['sports-highlight-title-generator']
    const { examples, faq, seoText } = await getGenericToolCopy(locale, tool ?? 'sports-highlight-title-generator', 'basic')

    return (
        <ToolPageLayout
            tool={tool}
            FormComponent={TitleGeneratorForm}
            examples={examples}
            faq={faq}
            seoText={seoText}
        />
    )
}
