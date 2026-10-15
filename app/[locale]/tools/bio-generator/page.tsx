import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import { useLocale } from 'next-intl'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import BioGeneratorForm from '@/components/tools/forms/BioGeneratorForm'
import { toolRegistry } from '@/lib/tools/registry'
import { setRequestLocale } from 'next-intl/server';

export const dynamic = 'force-static'


export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    return getToolMetadata('bio-generator', locale)
}

export default async function BioGeneratorPage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params;

    const {
        locale
    } = params;

    setRequestLocale(locale);
    // Omit non-serializable fields for the Client Component
    const serializableTool = toolRegistry['bio-generator']

    const examples = locale === 'es' ? [
        'Nicho: "Finanzas", Tono: "Profesional". Resultado → "Ayudándote a construir riqueza real a través de la inversión pasiva 📈".',
        'Nicho: "Fitness", Tono: "Divertido". Resultado → "Levanto cosas pesadas y ocasionalmente como pizza 🍕🏋️‍♂️".',
    ] : [
        'Niche "Finance", Tone: "Professional". Output → "Helping you build real wealth through passive investing 📈".',
        'Niche: "Fitness", Tone: "Funny". Output → "I lift heavy things and occasionally eat pizza 🍕🏋️‍♂️".',
    ]

    const faq = locale === 'es' ? [
        { q: '¿Qué es una biografía de alta conversión?', a: 'Es una bio que comunica claramente tu valor (quién eres y a quién ayudas) junto a un llamado a la acción (CTA) fuerte. Hace que los visitantes decidan seguirte instantáneamente.' },
        { q: '¿Puedo generar bios para cualquier red social?', a: 'Sí. Personalizamos la longitud y los emojis para adaptarse a TikTok, Instagram y YouTube, optimizando para sus propios formatos.' },
    ] : [
        { q: 'What makes a high-converting bio?', a: 'A bio that clearly communicates your value proposition (who you are and who you help) alongside a strong Call to Action (CTA). It makes profile visitors hit the follow button instantly.' },
        { q: 'Can I generate bios for any network?', a: 'Yes. We tailor length, styling, and emoji density based on TikTok, Instagram, and YouTube structure to optimize for their native formats.' },
    ]

    const seoText = locale === 'es'
        ? 'Genera biografías para redes sociales que convierten visitas en seguidores. Ideas de perfiles atractivos para TikTok, Instagram y YouTube en segundos.'
        : 'Generate social media bios that actually convert profile visitors into followers. Get attractive profile ideas for TikTok, Instagram, and YouTube in seconds.'


    return (
        <ToolPageLayout
            tool={serializableTool}
            FormComponent={BioGeneratorForm}
            examples={examples}
            faq={faq}
            seoText={seoText}
        />
    )
}
