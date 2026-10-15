import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import { useLocale } from 'next-intl'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import ViralVideoAnalyzerForm from '@/components/tools/forms/ViralVideoAnalyzerForm'
import { toolRegistry } from '@/lib/tools/registry'
import { setRequestLocale } from 'next-intl/server';

export const dynamic = 'force-static'


export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    return getToolMetadata('viral-video-analyzer', locale)
}

export default async function ViralVideoAnalyzerPage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params;

    const {
        locale
    } = params;

    setRequestLocale(locale);
    // Omit non-serializable fields (functions, Zod schema) for the Client Component
    const serializableTool = toolRegistry['viral-video-analyzer']

    const examples = locale === 'es' ? [
        'https://www.tiktok.com/@mrbeast/video... → El gancho visual, ritmo de edición y por qué funciona',
        'https://www.instagram.com/reel/... → Análisis de retención, llamada a la acción y formato',
    ] : [
        'https://www.tiktok.com/@mrbeast/video... → Visual hook breakdown, editing pace & retention drivers',
        'https://www.instagram.com/reel/... → Structure analysis, CTA placement and ideal duration',
    ]

    const faq = locale === 'es' ? [
        { q: '¿Qué mide exactamente este analizador?', a: 'La herramienta se fija en patrones estructurales y psicológicos probados que hacen virales los vídeos en TikTok, YouTube e Instagram: el tipo de gancho de los primeros 3 segundos, el ritmo narrativo y la llamada a la acción.' },
        { q: '¿Puedo enviar vídeos privados?', a: 'Solo funciona con URLs de vídeos públicos.' },
        { q: '¿Cómo me ayuda esto a crecer?', a: 'La mayoría de creadores intenta copiar vídeos virales sin entender POR QUÉ funcionaron. Al desglosar sus elementos psicológicos (el gancho, la retención y la duración), puedes aplicar esa misma ingeniería a tu propio contenido.' },
    ] : [
        { q: 'What exactly does this analyze?', a: 'The tool looks for proven structural and psychological patterns that make videos go viral on TikTok, YouTube and Instagram: the specific 3-second hook format, the narrative pacing, and the CTA mechanics.' },
        { q: 'Can I submit private videos?', a: 'It only works with public video URLs.' },
        { q: 'How does this help me grow?', a: 'Most creators try to copy viral videos without understanding WHY they worked. By breaking down the psychological elements (the hook, retention drivers, and duration), you can reverse-engineer that success for your own content.' },
    ]

    const seoText = locale === 'es'
        ? 'Descubre la fórmula del éxito de cualquier vídeo viral. Pega el enlace de un TikTok, Reel o YouTube Short y nuestra IA analizará el gancho inicial, la estructura narrativa y la retención para decirte exactamente qué lo hizo destacar y cómo puedes replicarlo.'
        : 'Unlock the success formula of any viral video. Paste a link from TikTok, Reels, or YouTube Shorts, and our AI will break down the opening hook, narrative structure, and retention strategies to tell you exactly why it blew up and how to replicate it.'


    return (
        <ToolPageLayout
            tool={serializableTool}
            FormComponent={ViralVideoAnalyzerForm}
            examples={examples}
            faq={faq}
            seoText={seoText}
        />
    )
}
