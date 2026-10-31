import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import HashtagForm from '@/components/tools/forms/HashtagForm'
import { toolRegistry } from '@/lib/tools/registry'
import { getTranslations, setRequestLocale } from 'next-intl/server'

export const dynamic = 'force-static'

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    return getToolMetadata('trending-hashtag-finder', locale)
}

export default async function SeoToolPage(props: { params: Promise<{ locale: string }> }) {
    const { locale } = await props.params

    setRequestLocale(locale)
    const tool = toolRegistry['trending-hashtag-finder']
    const t = await getTranslations('tool_pages.trending_hashtag_finder')

    return (
        <ToolPageLayout
            tool={tool}
            FormComponent={HashtagForm}
            examples={t.raw('examples') as string[]}
            faq={t.raw('faq') as { q: string; a: string }[]}
            seoText={t('seo_text')}
        />
    )
}
