import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import { useLocale } from 'next-intl'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import VideoPredictorForm from '@/components/tools/forms/VideoPredictorForm'
import { toolRegistry } from '@/lib/tools/registry'
import { setRequestLocale } from 'next-intl/server';

export const dynamic = 'force-static'


export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    return getToolMetadata('video-predictor', locale)
}

export default async function VideoPredictorPage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params;

    const {
        locale
    } = params;

    setRequestLocale(locale);
    // Omit non-serializable fields for the Client Component
    const serializableTool = toolRegistry['video-predictor']

    const examples = locale === 'es' ? [
        'Título "3 trucos de iPhone" de 15s en TikTok → Viral Score estimado y consejo: "Haz la intro más agresiva".',
        'Storytelling de 60s en Instagram → Muestra por qué el algoritmo de IG premia la retención en ese formato.',
    ] : [
        'Title "3 iPhone tricks", 15s on TikTok → Estimated Viral Score + tip: "Make the intro hook more aggressive".',
        '60s Storytelling on Instagram → Explains why the IG algorithm rewards retention differently for this format.',
    ]

    const faq = locale === 'es' ? [
        { q: '¿Qué precisión tiene el porcentaje de "Viral Score"?', a: 'Nuestra IA analiza cruces de datos entre la longitud del vídeo, la densidad del título/gancho inicial y los hashtags en base a las reglas actuales de los algoritmos (evaluando capacidad de retención). Es una estimación predictiva altamente basada en patrones de éxito, no una garantía mágica.' },
        { q: '¿Aplica para posts estáticos?', a: 'No. Está optimizado estrictamente para vídeo corto vertical (TikTok, Reels, Shorts) y sus mecánicas de "Scroll/Watch-time".' },
    ] : [
        { q: 'How accurate is the "Viral Score" percentage?', a: 'Our AI cross-analyzes video length, hook density, and hashtags against current algorithmic rules (such as retention capability). It is a highly-informed predictive estimate based on successful trends, not a magic guarantee.' },
        { q: 'Does this work for static posts?', a: 'No. It is strictly optimized for vertical short-form video (TikTok, Reels, Shorts) and scroll/watch-time mechanics.' },
    ]

    const seoText = locale === 'es'
        ? 'Deja de publicar a ciegas. Simula cómo le irá a tu próximo vídeo con nuestra IA de predicción. Calcula el "Viral Score" y ajusta tu título, duración y descripción antes de darle a subir.'
        : 'Stop posting blind. Simulate how your next video will perform with our predictor AI. Calculate your "Viral Score" and tune your title, description, and length before hitting publish.'


    return (
        <ToolPageLayout
            tool={serializableTool}
            FormComponent={VideoPredictorForm}
            examples={examples}
            faq={faq}
            seoText={seoText}
        />
    )
}
