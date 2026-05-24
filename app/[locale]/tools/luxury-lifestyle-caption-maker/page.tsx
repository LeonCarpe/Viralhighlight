import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import { useLocale } from 'next-intl'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import CaptionGeneratorForm from '@/components/tools/forms/CaptionGeneratorForm'
import { toolRegistry } from '@/lib/tools/registry'
import { unstable_setRequestLocale } from 'next-intl/server';

export const dynamic = 'force-static'


export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
    return getToolMetadata('luxury-lifestyle-caption-maker', locale)
}

export default function GeneratedToolPage({ params: { locale } }: { params: { locale: string } }) {
    unstable_setRequestLocale(locale);
    const tool = toolRegistry['luxury-lifestyle-caption-maker']

    const examples = ['"Secret to viral videos..."', '"3 mistakes you are making..."']
    const faq = [{ q: "How does it work?", a: "AI generates custom assets based on your input." }]
    const seoText = "Generates highly specific luxury lifestyle caption maker assets for your niche. Use our free tool to skyrocket your reach."

    return (
        <ToolPageLayout
            tool={tool}
            FormComponent={CaptionGeneratorForm}
            examples={examples}
            faq={faq}
            seoText={seoText}
        />
    )
}
