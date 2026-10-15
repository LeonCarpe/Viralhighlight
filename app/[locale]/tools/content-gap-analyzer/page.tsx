import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import { useLocale } from 'next-intl'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import ContentGapAnalyzerForm from '@/components/tools/forms/ContentGapAnalyzerForm'
import { toolRegistry } from '@/lib/tools/registry'
import { setRequestLocale } from 'next-intl/server';

export const dynamic = 'force-static'

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    return getToolMetadata('content-gap-analyzer', locale)
}

export default async function ContentGapAnalyzerPage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params;

    const {
        locale
    } = params;

    setRequestLocale(locale);
    // Omit non-serializable fields (functions, Zod schema) for the Client Component
    const serializableTool = toolRegistry['content-gap-analyzer']

    const examples = locale === 'es' ? [
        'Nicho "Fitness" + Plataforma "TikTok" → Revela que falta contenido sobre movilidad para gente en oficinas',
        'Nicho "Cocina" + Audiencia "Estudiantes" → Encuentra el hueco en recetas de 5 minutos baratas',
    ] : [
        '"Fitness" niche + "TikTok" platform → Reveals a gap in mobility drills for office workers',
        '"Cooking" niche + "Students" audience → Identifies a need for ultra-cheap 5-minute recipes',
    ]

    const faq = locale === 'es' ? [
        { q: '¿Qué es un content gap?', a: 'Es un "hueco" en el mercado: temas que tienen mucha gente interesada pero muy poco contenido de calidad creado. Es la forma más fácil de crecer rápido.' },
        { q: '¿Cómo identifica la IA estos huecos?', a: 'Analiza tendencias de búsqueda y saturación de contenido en los temas que indicas para encontrar ángulos poco explotados.' },
    ] : [
        { q: 'What is a content gap?', a: 'It is a "hole" in the market: topics with high interest but very little high-quality content. It is the fastest shortcut to rapid growth.' },
        { q: 'How does the AI find these gaps?', a: 'It cross-references search intent trends against content saturation for your specific topics to find under-served angles.' },
    ]

    const seoText = locale === 'es'
        ? 'Deja de competir con todo el mundo. Usa nuestra IA para encontrar los "Huecos de Contenido" en tu nicho. Descubre qué temas están infravalorados en TikTok, Reels e Instagram y domínalos antes que nadie.'
        : 'Stop competing with everyone else. Use our AI to find "Content Gaps" in your niche. Discover which topics are under-served on TikTok, Reels and Instagram and dominate them before anyone else.'


    return (
        <ToolPageLayout
            tool={serializableTool}
            FormComponent={ContentGapAnalyzerForm}
            examples={examples}
            faq={faq}
            seoText={seoText}
        />
    )
}
