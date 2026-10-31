export const revalidate = 3600

import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import { ViralTrendDetectorForm } from '@/components/tools/forms/ViralTrendDetectorForm'
import { toolRegistry } from '@/lib/tools/registry'
import { setRequestLocale, getTranslations } from 'next-intl/server'

export const dynamic = 'force-static'


export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    return getToolMetadata('viral-trend-detector', locale)
}

export default async function ViralTrendDetectorPage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params;

    const {
        locale
    } = params;

    setRequestLocale(locale);

    const t = await getTranslations('tool_pages.viral_trend_detector')
    const tool = toolRegistry['viral-trend-detector']

    const examples = t.raw('examples') as string[]

    const faq = t.raw('faq') as { q: string; a: string }[]

    const seoText = t('seo_text')

    return (
        <ToolPageLayout
            tool={tool}
            FormComponent={ViralTrendDetectorForm}
            examples={examples}
            faq={faq}
            seoText={seoText}
        />
    )
}
