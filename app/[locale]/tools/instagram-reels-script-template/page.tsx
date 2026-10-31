import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import PowerToolsSection from '@/components/tools/PowerToolsSection'
import HookForm from '@/components/tools/forms/HookForm'
import toolConfig from './config.json'
import { getTranslations, setRequestLocale } from 'next-intl/server'

export const dynamic = 'force-static'

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    return getToolMetadata(toolConfig.slug, locale)
}

export default async function SeoToolPage(props: { params: Promise<{ locale: string }> }) {
    const { locale } = await props.params

    setRequestLocale(locale)
    const tool = toolConfig as import('@/lib/tools/registry').ToolConfig
    const t = await getTranslations('tool_pages.instagram_reels_script_template')

    return (
        <div className="flex flex-col min-h-screen">
            <ToolPageLayout
                tool={tool}
                FormComponent={HookForm}
                examples={t.raw('examples') as string[]}
                faq={t.raw('faq') as { q: string; a: string }[]}
                seoText={t('seo_text')}
            />
            <PowerToolsSection locale={locale} />
        </div>
    )
}
