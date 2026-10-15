import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import { useLocale } from 'next-intl'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import BestPostingTimeForm from '@/components/tools/forms/BestPostingTimeForm'
import { toolRegistry } from '@/lib/tools/registry'
import { setRequestLocale } from 'next-intl/server';

export const dynamic = 'force-static'


export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    return getToolMetadata('best-posting-time', locale)
}

export default async function BestPostingTimePage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params;

    const {
        locale
    } = params;

    setRequestLocale(locale);
    const tool = toolRegistry['best-posting-time']

    const examples = locale === 'es' ? [
        'Nicho: Fitness\nZona Horaria detectada: Europe/Madrid\nPlataformas: Instragram',
        'Nicho: Memes de animales\nZona Horaria detectada: America/Bogota\nPlataformas: TikTok',
    ] : [
        'Niche: Online Business & SaaS\nDetected Timezone: America/New_York\nPlatform: YouTube',
        'Niche: Daily vlogs in college\nDetected Timezone: Europe/London\nPlatform: TikTok',
    ]

    const faq = locale === 'es' ? [
        { q: '¿Por qué importa mi zona horaria?', a: 'La IA cruza cuándo se conectará más gente de tu nicho y calcula la hora exacta convirtiéndola a tu reloj local para que sepas a qué hora darle a publicar.' },
        { q: '¿Cambian las horas según la plataforma?', a: 'Sí. El usuario de Instagram suele navegar más por la noche y el fin de semana, mientras que un video largo de YouTube rinde muy bien publicándose los fines de semana por la mañana.' },
    ] : [
        { q: 'Why does my timezone matter?', a: 'The AI crunches when the most specific audience in your niche gets online and converts those peaks entirely to your local clock, so you know exactly when to hit publish.' },
        { q: 'Do ideal times shift depending on the platform?', a: 'Yes. Instagram users typically check feeds on weekday nights/weekends, whereas long-form YouTube videos thrive when uploaded on weekend mornings.' },
    ]

    const seoText = locale === 'es'
        ? 'Publicar en el momento equivocado puede matar un video que iba a ser viral. Descubre a qué hora tu audiencia específica navega y añade los recordatorios a tu Google Calendar para tener constancia absoluta.'
        : 'Posting a viral-worthy video at the wrong time can kill its momentum completely. Discover exactly when your specific audience is online and natively add reminders to your Google Calendar to build extreme consistency.'

    // Omit non-serializable fields for the Client Component
    const serializableTool = toolRegistry['best-posting-time']

    return (
        <ToolPageLayout
            tool={serializableTool}
            FormComponent={BestPostingTimeForm}
            examples={examples}
            faq={faq}
            seoText={seoText}
        />
    )
}
