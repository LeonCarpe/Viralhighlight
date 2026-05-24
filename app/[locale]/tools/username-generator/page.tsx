import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import { useTranslations } from 'next-intl'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import UsernameGeneratorForm from '@/components/tools/forms/UsernameGeneratorForm'
import { toolRegistry } from '@/lib/tools/registry'
import { unstable_setRequestLocale } from 'next-intl/server';

export const dynamic = 'force-static'


export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
    return getToolMetadata('username-generator', locale)
}

export default function UsernameGeneratorPage({ params: { locale } }: { params: { locale: string } }) {
    unstable_setRequestLocale(locale);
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
