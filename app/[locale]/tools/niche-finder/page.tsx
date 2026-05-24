import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import { useTranslations } from 'next-intl'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import NicheFinderForm from '@/components/tools/forms/NicheFinderForm'
import { toolRegistry } from '@/lib/tools/registry'
import { unstable_setRequestLocale } from 'next-intl/server';

export const dynamic = 'force-static'


export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
    return getToolMetadata('niche-finder', locale)
}

export default function NicheFinderPage({ params: { locale } }: { params: { locale: string } }) {
    unstable_setRequestLocale(locale);
    const t = useTranslations('tool_pages.niche_finder')
    // Omit non-serializable fields for the Client Component
    const serializableTool = toolRegistry['niche-finder']

    return (
        <ToolPageLayout
            tool={serializableTool}
            FormComponent={NicheFinderForm}
            examples={t.raw('examples')}
            faq={t.raw('faq')}
            seoText={t('seo_text')}
        />
    )
}
