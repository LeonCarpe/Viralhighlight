import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import { useTranslations } from 'next-intl'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import CaptionGeneratorForm from '@/components/tools/forms/CaptionGeneratorForm'
import { toolRegistry } from '@/lib/tools/registry'
import { unstable_setRequestLocale } from 'next-intl/server';

export const dynamic = 'force-static'


export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
    return getToolMetadata('caption-generator', locale)
}

export default function CaptionGeneratorPage({ params: { locale } }: { params: { locale: string } }) {
    unstable_setRequestLocale(locale);
    const t = useTranslations('tool_pages.caption_generator')
    // Omit non-serializable fields for the Client Component
    const serializableTool = toolRegistry['caption-generator']

    return (
        <ToolPageLayout
            tool={serializableTool}
            FormComponent={CaptionGeneratorForm}
            examples={t.raw('examples')}
            faq={t.raw('faq')}
            seoText={t('seo_text')}
        />
    )
}
