import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import ViralVideoAnalyzerForm from '@/components/tools/forms/ViralVideoAnalyzerForm'
import { toolRegistry } from '@/lib/tools/registry'
import { setRequestLocale, getTranslations } from 'next-intl/server'

export const dynamic = 'force-static'


export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    return getToolMetadata('viral-video-analyzer', locale)
}

export default async function ViralVideoAnalyzerPage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params;

    const {
        locale
    } = params;

    setRequestLocale(locale);

    const t = await getTranslations('tool_pages.viral_video_analyzer')
    // Omit non-serializable fields (functions, Zod schema) for the Client Component
    const serializableTool = toolRegistry['viral-video-analyzer']

    const examples = t.raw('examples') as string[]

    const faq = t.raw('faq') as { q: string; a: string }[]

    const seoText = t('seo_text')


    return (
        <ToolPageLayout
            tool={serializableTool}
            FormComponent={ViralVideoAnalyzerForm}
            examples={examples}
            faq={faq}
            seoText={seoText}
        />
    )
}
