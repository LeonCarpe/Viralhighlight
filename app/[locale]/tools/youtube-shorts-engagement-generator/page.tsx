import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import { useLocale } from 'next-intl'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import TitleGeneratorForm from '@/components/tools/forms/TitleGeneratorForm'
import { toolRegistry } from '@/lib/tools/registry'
import { setRequestLocale } from 'next-intl/server';

export const dynamic = 'force-static'


export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    return getToolMetadata('youtube-shorts-engagement-generator', locale)
}

export default async function GeneratedToolPage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params;

    const {
        locale
    } = params;

    setRequestLocale(locale);
    const tool = toolRegistry['youtube-shorts-engagement-generator']

    const examples = ['"Secret to viral videos..."', '"3 mistakes you are making..."']
    const faq = [{ q: "How does it work?", a: "AI generates custom assets based on your input." }]
    const seoText = "Automatically generate engagement questions for YouTube Shorts to increase reach. Use our free tool to skyrocket your reach."

    return (
        <ToolPageLayout
            tool={tool}
            FormComponent={TitleGeneratorForm}
            examples={examples}
            faq={faq}
            seoText={seoText}
        />
    )
}
