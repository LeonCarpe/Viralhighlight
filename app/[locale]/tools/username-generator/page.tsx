import { use } from "react";
import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import { useTranslations } from 'next-intl'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import UsernameGeneratorForm from '@/components/tools/forms/UsernameGeneratorForm'
import { toolRegistry } from '@/lib/tools/registry'
import { setRequestLocale } from 'next-intl/server';

export const dynamic = 'force-static'


export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    return getToolMetadata('username-generator', locale)
}

export default function UsernameGeneratorPage(props: { params: Promise<{ locale: string }> }) {
    const params = use(props.params);

    const {
        locale
    } = params;

    setRequestLocale(locale);
    const t = useTranslations('tool_pages.username_generator')
    // Omit non-serializable fields for the Client Component
    const serializableTool = toolRegistry['username-generator']

    return (
        <ToolPageLayout
            tool={serializableTool}
            FormComponent={UsernameGeneratorForm}
            examples={t.raw('examples')}
            faq={t.raw('faq')}
            seoText={t('seo_text')}
        />
    )
}
