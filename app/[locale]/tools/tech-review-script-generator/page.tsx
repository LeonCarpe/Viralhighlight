import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import { useLocale } from 'next-intl'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import ScriptGeneratorForm from '@/components/tools/forms/ScriptGeneratorForm'
import { toolRegistry } from '@/lib/tools/registry'


export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
    return getToolMetadata('tech-review-script-generator', locale)
}

export default function GeneratedToolPage() {
    const locale = useLocale()
    const tool = toolRegistry['tech-review-script-generator']

    const examples = ['"Secret to viral videos..."', '"3 mistakes you are making..."']
    const faq = [{ q: "How does it work?", a: "AI generates custom assets based on your input." }]
    const seoText = "Generates highly specific tech review script generator assets for your niche. Use our free tool to skyrocket your reach."

    return (
        <ToolPageLayout
            tool={tool}
            FormComponent={ScriptGeneratorForm}
            examples={examples}
            faq={faq}
            seoText={seoText}
        />
    )
}
