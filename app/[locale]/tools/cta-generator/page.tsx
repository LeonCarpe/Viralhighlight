import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import { useLocale } from 'next-intl'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import CtaGeneratorForm from '@/components/tools/forms/CtaGeneratorForm'
import { toolRegistry } from '@/lib/tools/registry'
import { setRequestLocale } from 'next-intl/server';

export const dynamic = 'force-static'


export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    return getToolMetadata('cta-generator', locale)
}

export default async function CtaGeneratorPage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params;

    const {
        locale
    } = params;

    setRequestLocale(locale);
    // Omit non-serializable fields for the Client Component
    const serializableTool = toolRegistry['cta-generator']

    const examples = locale === 'es' ? [
        'Nicho: "Fitness", Objetivo: "Seguidores". Resultado → "¡Sígueme para rutinas diarias!", "No te pierdas el entreno de hoy, dale a seguir".',
        'Nicho: "Finanzas", Objetivo: "Comentarios". Resultado → "¿En qué inviertes tú? ¡Déjalo abajo!", "Comenta tu regla de oro para ahorrar".',
    ] : [
        'Niche "Fitness", Goal: "Followers". Output → "Follow for daily fitness tips!", "Don’t miss today’s workout — hit follow!".',
        'Niche: "Finance", Goal: "Comments". Output → "What are you investing in? Let me know below!", "Comment your golden rule for saving money!".',
    ]

    const faq = locale === 'es' ? [
        { q: '¿Por qué necesito un CTA?', a: 'Un Call to Action (Llamado a la Acción) indica a tus espectadores exactamente qué hacer después de consumir tu contenido, aumentando drásticamente la conversión.' },
        { q: '¿Cuál es el mejor objetivo?', a: 'Depende de tus necesidades. Usa clics para ventas/tráfico, seguidores para crecer, o comentarios/compartidos para empujar el algoritmo viral.' },
    ] : [
        { q: 'Why do I need a CTA?', a: 'A Call to Action tells your viewers exactly what to do next. If you don’t ask, they won’t act. CTAs drastically increase conversion.' },
        { q: 'What is the best goal?', a: 'It depends on your needs. Use clicks for traffic/sales, follows for audience growth, or comments/shares to push the viral algorithm.' },
    ]

    const seoText = locale === 'es'
        ? 'Genera botones y llamados a la acción irresistibles para tus redes sociales. Optimiza tus posts para conseguir más seguidores, likes y clics usando nuestra IA.'
        : 'Generate irresistible calls to action for your social media. Optimize your posts to get more followers, likes, and clicks using our AI generator.'


    return (
        <ToolPageLayout
            tool={serializableTool}
            FormComponent={CtaGeneratorForm}
            examples={examples}
            faq={faq}
            seoText={seoText}
        />
    )
}
