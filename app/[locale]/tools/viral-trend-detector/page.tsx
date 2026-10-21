export const revalidate = 3600

import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import { useLocale } from 'next-intl'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import { ViralTrendDetectorForm } from '@/components/tools/forms/ViralTrendDetectorForm'
import { toolRegistry } from '@/lib/tools/registry'
import { setRequestLocale } from 'next-intl/server';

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
    const tool = toolRegistry['viral-trend-detector']

    const examples = locale === 'es' ? [
        'Nicho: Fitness en TikTok → "10-min ab challenge", "#homeworkout", "Antes y después 30 días"',
        'Nicho: Finanzas en YouTube → "Error que te cuesta miles", "Cómo invertir sin dinero", "#finanzaspersonales"',
    ] : [
        'Niche: Fitness on TikTok → "10-min ab challenge", "#homeworkout", "Before & after 30 days"',
        'Niche: Finance on YouTube → "Mistake costing you thousands", "How to invest with no money", "#personalfinance"',
    ]

    const faq = locale === 'es' ? [
        { q: '¿Con qué frecuencia cambian las tendencias?', a: 'En TikTok las tendencias pueden cambiar en 48-72h. En YouTube e Instagram los ciclos son más largos (2-4 semanas). Esta herramienta te da señales de lo que está subiendo ahora, no de lo que ya llegó a su pico.' },
        { q: '¿Debo seguir siempre las tendencias?', a: 'Solo si encajan con tu nicho. Forzar una tendencia que no tiene nada que ver con tu contenido habitual puede confundir al algoritmo y a tu audiencia. Úsalas como ángulos, no como temática completa.' },
    ] : [
        { q: 'How often do trends change?', a: 'On TikTok trends can shift every 48-72h. On YouTube and Instagram cycles are longer (2-4 weeks). This tool gives you signals of what\'s climbing now, not what has already peaked.' },
        { q: 'Should I always follow trends?', a: 'Only if they fit your niche. Forcing a trend that has nothing to do with your usual content can confuse the algorithm and your audience. Use them as angles, not full topics.' },
    ]

    const seoText = locale === 'es'
        ? 'Los resultados son ideas generadas por IA a partir de posts virales recientes de nuestra base de datos. No son un feed de tendencias en directo: úsalos como punto de partida y compruébalos en tu nicho.'
        : 'Results are AI-generated ideas built from recent viral posts in our database. They are not a live trend feed: use them as a starting point and check them against your niche.'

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
