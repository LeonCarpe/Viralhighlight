import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import { useTranslations } from 'next-intl'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import HashtagForm from '@/components/tools/forms/HashtagForm'
import { toolRegistry } from '@/lib/tools/registry'


export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
    return getToolMetadata('hashtag-generator', locale)
}

export default function HashtagGeneratorPage() {
    const t = useTranslations('tool_pages.hashtag_generator')
    // Omit non-serializable fields for the Client Component
    const serializableTool = toolRegistry['hashtag-generator']

    return (
        <ToolPageLayout
            tool={serializableTool}
            FormComponent={HashtagForm}
            examples={t.raw('examples')}
            faq={t.raw('faq')}
            seoText={t('seo_text')}
        />
    )
}
