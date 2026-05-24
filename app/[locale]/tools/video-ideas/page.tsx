import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import { useTranslations } from 'next-intl'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import VideoIdeasForm from '@/components/tools/forms/VideoIdeasForm'
import { toolRegistry } from '@/lib/tools/registry'
import { unstable_setRequestLocale } from 'next-intl/server';

export const dynamic = 'force-static'


export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
    return getToolMetadata('video-ideas', locale)
}

export default function VideoIdeasPage({ params: { locale } }: { params: { locale: string } }) {
    unstable_setRequestLocale(locale);
    const t = useTranslations('tool_pages.video_ideas')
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
