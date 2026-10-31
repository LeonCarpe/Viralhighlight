import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import { getGenericToolCopy } from '@/lib/tools/generic-copy'
import HookForm from '@/components/tools/forms/HookForm'
import { toolRegistry } from '@/lib/tools/registry'
import { setRequestLocale } from 'next-intl/server'

export const dynamic = 'force-static'

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    return getToolMetadata('tattoo-artist-content-plan', locale)
}

export default async function GeneratedToolPage(props: { params: Promise<{ locale: string }> }) {
    const { locale } = await props.params

    setRequestLocale(locale)
    const tool = toolRegistry['tattoo-artist-content-plan']
    const { examples, faq, seoText } = await getGenericToolCopy(locale, tool ?? 'tattoo-artist-content-plan', 'basic')

    return (
        <ToolPageLayout
            tool={tool}
            FormComponent={HookForm}
            examples={examples}
            faq={faq}
            seoText={seoText}
        />
    )
}
