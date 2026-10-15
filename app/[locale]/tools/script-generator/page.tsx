import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import { useLocale } from 'next-intl'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import ScriptGeneratorForm from '@/components/tools/forms/ScriptGeneratorForm'
import { toolRegistry } from '@/lib/tools/registry'
import { setRequestLocale } from 'next-intl/server';

export const dynamic = 'force-static'


export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    return getToolMetadata('script-generator', locale)
}

export default async function ScriptGeneratorPage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params;

    const {
        locale
    } = params;

    setRequestLocale(locale);
    // Omit non-serializable fields for the Client Component
    const serializableTool = toolRegistry['script-generator']

    const examples = locale === 'es' ? [
        '¿Cometes estos 3 errores como principiante en el gimnasio?\n\nError 1: Saltar el calentamiento. Esto aumenta el riesgo de lesiones y reduce tu rendimiento en los levantamientos principales.\n\nError 2: Mala técnica por levantar mucho peso. Baja el ego, domina el movimiento y ahí es donde ocurre la hipertrofia.\n\nError 3: No tener un plan. Llegar y hacer máquinas al azar no construye músculo.\n\n👇 ¡Guarda este video y arregla tu rutina hoy!',
        'No cometas este error al comprar tu primer coche...\n\nTodos buscan el coche más barato o con más estilo, pero se olvidan del coste de mantenimiento a largo plazo.\n\nEl precio de compra es solo el principio.\n\n👉 Sígueme para más consejos financieros y de motor.',
    ] : [
        'Are you making these 3 beginner mistakes at the gym?\n\nMistake 1: Skipping warm-up. This increases injury risk and kills your real lifting performance.\n\nMistake 2: Poor form from ego lifting. Drop the weight, master the form, and that is where hypertrophy happens.\n\nMistake 3: No plan. Showing up and doing random machines won\'t build muscle.\n\n👇 Save this video and fix your routine today!',
        'Stop making this mistake when buying your first car...\n\nEveryone looks for the cheapest or most stylish car, but they forget about the long-term maintenance costs.\n\nThe purchase price is just the beginning.\n\n👉 Follow me for more financial and auto tips.',
    ]

    const faq = locale === 'es' ? [
        { q: '¿Qué es exactamente el gancho (hook) inicial?', a: 'El gancho o hook es la primera frase del vídeo diseñada para captar la atención inmediatamente antes de que el usuario haga scroll.' },
        { q: '¿Tengo que dar yo el hook obligatoriamente?', a: '¡No! Si dejas el campo vacío, la Inteligencia Artificial generará ganchos potentes automáticamente basados en tu tema.' },
    ] : [
        { q: 'What exactly is a starting hook?', a: 'A hook is the very first sentence of your video designed to grab attention immediately before the user scrolls away.' },
        { q: 'Do I have to provide the hook myself?', a: 'No! If you leave the field empty, the AI will automatically generate powerful, scroll-stopping hooks based on your topic.' },
    ]

    const seoText = locale === 'es'
        ? 'Aprende a estructurar contenido que retenga a la audiencia. Nuestro Generador de Guiones crea guiones cortos optimizados para TikTok, Reels y Shorts con un principio (gancho), medio (valor) y final (llamada a la acción) que funciona.'
        : 'Learn to structure content that retains your audience. Our Script Generator creates short video scripts optimized for TikTok, Reels, and Shorts featuring a perfect beginning (hook), middle (value) and end (CTA) that works.'

    return (
        <ToolPageLayout
            tool={serializableTool}
            FormComponent={ScriptGeneratorForm}
            examples={examples}
            faq={faq}
            seoText={seoText}
        />
    )
}
