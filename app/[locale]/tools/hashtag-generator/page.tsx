import { use } from "react";
import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import { useTranslations } from 'next-intl'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import HashtagForm from '@/components/tools/forms/HashtagForm'
import { toolRegistry } from '@/lib/tools/registry'
import { setRequestLocale } from 'next-intl/server';

export const dynamic = 'force-static'


export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    return getToolMetadata('hashtag-generator', locale)
}

export default function HashtagGeneratorPage(props: { params: Promise<{ locale: string }> }) {
    const params = use(props.params);

    const {
        locale
    } = params;

    setRequestLocale(locale);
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
