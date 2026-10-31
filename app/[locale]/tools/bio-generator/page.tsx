import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import BioGeneratorForm from '@/components/tools/forms/BioGeneratorForm'
import { toolRegistry } from '@/lib/tools/registry'
import { setRequestLocale, getTranslations } from 'next-intl/server'

export const dynamic = 'force-static'


export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    return getToolMetadata('bio-generator', locale)
}

export default async function BioGeneratorPage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params;

    const {
        locale
    } = params;

    setRequestLocale(locale);

    const t = await getTranslations('tool_pages.bio_generator')
    // Omit non-serializable fields for the Client Component
    const serializableTool = toolRegistry['bio-generator']

    const examples = t.raw('examples') as string[]

    const faq = t.raw('faq') as { q: string; a: string }[]

    const seoText = t('seo_text')


    return (
        <ToolPageLayout
            tool={serializableTool}
            FormComponent={BioGeneratorForm}
            examples={examples}
            faq={faq}
            seoText={seoText}
        />
    )
}
