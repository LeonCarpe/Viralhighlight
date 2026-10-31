import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import { getGenericToolCopy } from '@/lib/tools/generic-copy'
import VideoIdeasForm from '@/components/tools/forms/VideoIdeasForm'
import { toolRegistry } from '@/lib/tools/registry'
import { setRequestLocale } from 'next-intl/server'

export const dynamic = 'force-static'

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    return getToolMetadata('reaction-video-idea-maker', locale)
}

export default async function GeneratedToolPage(props: { params: Promise<{ locale: string }> }) {
    const { locale } = await props.params

    setRequestLocale(locale)
    const tool = toolRegistry['reaction-video-idea-maker']
    const { examples, faq, seoText } = await getGenericToolCopy(locale, tool ?? 'reaction-video-idea-maker', 'basic')

    return (
        <ToolPageLayout
            tool={tool}
            FormComponent={VideoIdeasForm}
            examples={examples}
            faq={faq}
            seoText={seoText}
        />
    )
}
