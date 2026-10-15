import { use } from "react";
import { useTranslations } from 'next-intl'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import HookForm from '@/components/tools/forms/HookForm'
import { toolRegistry } from '@/lib/tools/registry'
import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server';

export const dynamic = 'force-static'

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    return getToolMetadata('hook-generator', locale)
}

export default function HookGeneratorPage(props: { params: Promise<{ locale: string }> }) {
    const params = use(props.params);

    const {
        locale
    } = params;

    setRequestLocale(locale);
    const t = useTranslations('tool_pages.hook_generator')
    //...
    // Omit non-serializable fields for the Client Component
    const serializableTool = toolRegistry['hook-generator']

    return (
        <ToolPageLayout
            tool={serializableTool}
            FormComponent={HookForm}
            examples={t.raw('examples')}
            faq={t.raw('faq')}
            seoText={t('seo_text')}
        />
    )
}
