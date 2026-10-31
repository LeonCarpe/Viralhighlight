import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import { getGenericToolCopy } from '@/lib/tools/generic-copy'
import HashtagForm from '@/components/tools/forms/HashtagForm'
import { toolRegistry } from '@/lib/tools/registry'
import { setRequestLocale } from 'next-intl/server'

export const dynamic = 'force-static'

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    return getToolMetadata('food-blogger-hashtag-generator', locale)
}

export default async function GeneratedToolPage(props: { params: Promise<{ locale: string }> }) {
    const { locale } = await props.params

    setRequestLocale(locale)
    const tool = toolRegistry['food-blogger-hashtag-generator']
    const { examples, faq, seoText } = await getGenericToolCopy(locale, tool ?? 'food-blogger-hashtag-generator', 'basic')

    return (
        <ToolPageLayout
            tool={tool}
            FormComponent={HashtagForm}
            examples={examples}
            faq={faq}
            seoText={seoText}
        />
    )
}
