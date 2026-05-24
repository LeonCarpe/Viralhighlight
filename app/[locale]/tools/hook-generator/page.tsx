import { useTranslations } from 'next-intl'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import HookForm from '@/components/tools/forms/HookForm'
import { toolRegistry } from '@/lib/tools/registry'
import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import { unstable_setRequestLocale } from 'next-intl/server';

export const dynamic = 'force-static'

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
    return getToolMetadata('hook-generator', locale)
}

export default function HookGeneratorPage({ params: { locale } }: { params: { locale: string } }) {
    unstable_setRequestLocale(locale);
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
