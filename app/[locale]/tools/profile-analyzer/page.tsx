import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import { useLocale } from 'next-intl'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import ProfileAnalyzerForm from '@/components/tools/forms/ProfileAnalyzerForm'
import { toolRegistry } from '@/lib/tools/registry'
import { setRequestLocale } from 'next-intl/server';

export const dynamic = 'force-static'


export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    return getToolMetadata('profile-analyzer', locale)
}

export default async function ProfileAnalyzerPage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params;

    const {
        locale
    } = params;

    setRequestLocale(locale);
    // Omit non-serializable fields (functions, Zod schema) for the Client Component
    const serializableTool = toolRegistry['profile-analyzer']

    const examples = locale === 'es' ? [
        'https://www.instagram.com/natgeo + "fotografía de naturaleza" → informe con fortalezas, debilidades y 5 acciones',
        'https://www.tiktok.com/@charlidamelio + "entretenimiento y baile" → puntuación de crecimiento y estrategia',
    ] : [
        'https://www.instagram.com/natgeo + "nature photography" → strengths, weaknesses & 5 growth actions',
        'https://www.tiktok.com/@charlidamelio + "entertainment & dance" → growth score + strategy report',
    ]

    const faq = locale === 'es' ? [
        { q: '¿Necesito dar acceso a mi cuenta?', a: 'No. Solo introduces la URL pública de tu perfil. No se requiere ningún inicio de sesión ni permiso.' },
        { q: '¿Por qué no lee los datos reales de mi perfil?', a: 'Las APIs de TikTok, Instagram y YouTube están protegidas y requieren aprobación corporativa. El análisis se basa en el conocimiento profundo de patrones de crecimiento en tu plataforma y nicho específicos, lo cual resulta igual de accionable.' },
        { q: '¿Funciona con perfiles privados?', a: 'Solo con perfiles públicos. Si tu cuenta es privada, la IA usará el contexto de tu nicho y plataforma para dar recomendaciones estratégicas igualmente válidas.' },
    ] : [
        { q: 'Do I need to give access to my account?', a: 'No. You just enter your public profile URL. No login or permissions required.' },
        { q: 'Why doesn\'t it read my real profile data?', a: 'TikTok, Instagram and YouTube APIs are restricted and require corporate approval. The analysis is based on deep knowledge of growth patterns in your specific platform and niche, which is equally actionable.' },
        { q: 'Does it work with private profiles?', a: 'Public profiles only. If your account is private, the AI uses your niche and platform context to give equally valid strategic recommendations.' },
    ]

    const seoText = locale === 'es'
        ? 'La mayoría de creadores en TikTok, Instagram y YouTube no saben qué está frenando su crecimiento. Esta herramienta analiza tu nicho y plataforma para darte un informe con fortalezas reales, puntos débiles y acciones inmediatas. Sin métricas que introducir manualmente. Solo tu URL.'
        : 'Most TikTok, Instagram and YouTube creators don\'t know what\'s holding back their growth. This tool analyzes your niche and platform to give you a report with real strengths, weak spots, and immediate actions. No manual metrics. Just your URL.'


    return (
        <ToolPageLayout
            tool={serializableTool}
            FormComponent={ProfileAnalyzerForm}
            examples={examples}
            faq={faq}
            seoText={seoText}
        />
    )
}
