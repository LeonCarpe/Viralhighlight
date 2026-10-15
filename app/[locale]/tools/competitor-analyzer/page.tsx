import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import { useLocale } from 'next-intl'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import CompetitorAnalyzerForm from '@/components/tools/forms/CompetitorAnalyzerForm'
import { toolRegistry } from '@/lib/tools/registry'
import { setRequestLocale } from 'next-intl/server';

export const dynamic = 'force-static'


export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    return getToolMetadata('competitor-analyzer', locale)
}

export default async function CompetitorAnalyzerPage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params;

    const {
        locale
    } = params;

    setRequestLocale(locale);
    // Omit non-serializable fields for the Client Component
    const serializableTool = toolRegistry['competitor-analyzer']

    const examples = locale === 'es' ? [
        'Comparar tu TikTok con uno grande en "Comedia" → Identifica que su gancho dura 1 segundo menos y usan más cortes',
        'Comparar tu Instagram con competencia local → Resalta si tu frecuencia de publicación es demasiado baja',
    ] : [
        'Compare your TikTok with a big "Comedy" creator → Identifies their hook is 1s shorter and uses faster cuts',
        'Compare your Instagram with local competition → Highlights if your posting frequency is too low',
    ]

    const faq = locale === 'es' ? [
        { q: '¿Qué métricas evalúa la herramienta?', a: 'Nuestra IA analiza aspectos estratégicos según cada plataforma y nicho. Se centra en: Volumen de Publicación, Calidad de Ganchos (Hooks), Formatos y Retención de Comunidad, generando una comparativa estimada pero táctica.' },
        { q: '¿Necesito acceso a la otra cuenta?', a: 'Para nada. Solo introduce las dos URLs públicas. La IA deduce el posicionamiento basado en patrones conocidos de crecimiento.' },
        { q: '¿Puedo comparar de diferentes redes sociales?', a: 'Puedes, pero el análisis será mucho menos preciso. Recomendamos siempre comparar cuentas de TikTok vs TikTok, o Instagram vs Instagram.' },
    ] : [
        { q: 'What metrics does the tool evaluate?', a: 'Our AI analyzes strategic aspects specific to each platform and niche. It focuses on: Posting Volume, Hook Quality, Formats, and Community Retention, generating a tactical, estimated breakdown.' },
        { q: 'Do I need access to their account?', a: 'Not at all. Just input both public URLs. The AI deduces positioning based on known growth patterns.' },
        { q: 'Can I cross-compare different networks?', a: 'You can, but the analysis will be far less relevant. We strongly recommend comparing TikTok vs TikTok or Instagram vs Instagram.' },
    ]

    const seoText = locale === 'es'
        ? 'Acelera tu crecimiento copiando lo que ya funciona. Pon cara a cara tu cuenta contra tus competidores y descubre al instante qué vacíos de contenido puedes aprovechar y cómo te ganan en interacción, todo gracias a la IA.'
        : 'Accelerate your growth by copying what already works. Put your account head-to-head against competitors and instantly discover content gaps and why they beat your engagement, all powered by AI.'

    return (
        <ToolPageLayout
            tool={serializableTool}
            FormComponent={CompetitorAnalyzerForm}
            examples={examples}
            faq={faq}
            seoText={seoText}
        />
    )
}
