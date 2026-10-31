import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import { getGenericToolCopy } from '@/lib/tools/generic-copy'
import ScriptGeneratorForm from '@/components/tools/forms/ScriptGeneratorForm'
import { toolRegistry } from '@/lib/tools/registry'
import { setRequestLocale } from 'next-intl/server'

export const dynamic = 'force-static'

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    return getToolMetadata('diy-craft-script-idea', locale)
}

export default async function GeneratedToolPage(props: { params: Promise<{ locale: string }> }) {
    const { locale } = await props.params

    setRequestLocale(locale)
    const tool = toolRegistry['diy-craft-script-idea']
    const { examples, faq, seoText } = await getGenericToolCopy(locale, tool ?? 'diy-craft-script-idea', 'basic')

    return (
        <ToolPageLayout
            tool={tool}
            FormComponent={ScriptGeneratorForm}
            examples={examples}
            faq={faq}
            seoText={seoText}
        />
    )
}
