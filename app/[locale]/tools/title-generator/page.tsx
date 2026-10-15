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

    return getToolMetadata('title-generator', locale)
}

export default async function TitleGeneratorPage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params;

    const {
        locale
    } = params;

    setRequestLocale(locale);
    // Omit non-serializable fields for the Client Component
    const serializableTool = toolRegistry['title-generator']

    const examples = locale === 'es' ? [
        '10 Errores Que Están Arruinando Tu Entrenamiento',
        'La Rutina De Gimnasio Definitiva Para Principiantes',
        'Cómo Conseguir Abdominales Rápido (Sin Errores)',
    ] : [
        '10 Mistakes That Are Ruining Your Workouts',
        'The Ultimate Gym Routine for Beginners',
        'How to Get Abs Fast (Without Mistakes)',
    ]

    const faq = locale === 'es' ? [
        { q: '¿Los títulos están enfocados en el SEO o en el clickbait?', a: 'Nuestra IA combina ambos. Mantienen un formato amigable para el algoritmo (SEO) pero emplean ganchos psicológicos que disparan el Click-Through Rate (CTR).' },
        { q: '¿Cuál es la longitud ideal para un título?', a: 'Para plataformas como YouTube, sugerimos mantenerlos por debajo de los 60 caracteres para evitar que se trunquen en la vista previa de móviles.' },
    ] : [
        { q: 'Are the titles focused on SEO or clickbait?', a: 'Our AI utilizes a hybrid approach. The titles remain algorithm-friendly for search (SEO) while employing psychological hooks that maximize Click-Through Rate (CTR).' },
        { q: 'What is the optimal length for a title?', a: 'For platforms like YouTube, we recommend keeping them under 60 characters so they avoid getting truncated on mobile devices.' },
    ]

    const seoText = locale === 'es'
        ? 'Aumenta tus visualizaciones con el mejor Generador de Títulos para vídeos y redes sociales. Transforma ideas simples en títulos irresistibles y magnéticos en segundos.'
        : 'Skyrocket your views with the best Title Generator for videos and social media. Turn plain ideas into irresistible, clickable titles in just seconds.'

    return (
        <ToolPageLayout
            tool={serializableTool}
            FormComponent={TitleGeneratorForm}
            examples={examples}
            faq={faq}
            seoText={seoText}
        />
    )
}
