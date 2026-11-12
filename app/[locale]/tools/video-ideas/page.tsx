import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import VideoIdeasForm from '@/components/tools/forms/VideoIdeasForm'
import { toolRegistry } from '@/lib/tools/registry'
import { getTranslations, setRequestLocale } from 'next-intl/server'

export const dynamic = 'force-static'

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params

    const { locale } = params

    return getToolMetadata('video-ideas', locale)
}

export default async function VideoIdeasPage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params

    const { locale } = params

    setRequestLocale(locale)
    const t = await getTranslations({ locale, namespace: 'tool_pages.video_ideas' })
    // Omit non-serializable fields for the Client Component
    const serializableTool = toolRegistry['video-ideas']

    return (
        <ToolPageLayout
            tool={serializableTool}
            FormComponent={VideoIdeasForm}
            examples={t.raw('examples')}
            faq={t.raw('faq')}
            seoText={t('seo_text')}
        />
    )
}
