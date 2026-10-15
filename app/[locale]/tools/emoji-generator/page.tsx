import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import { useLocale } from 'next-intl'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import { EmojiGeneratorForm } from '@/components/tools/forms/EmojiGeneratorForm'
import { toolRegistry } from '@/lib/tools/registry'
import { setRequestLocale } from 'next-intl/server';

export const dynamic = 'force-static'


export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    return getToolMetadata('emoji-generator', locale)
}

export default async function EmojiGeneratorPage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params;

    const {
        locale
    } = params;

    setRequestLocale(locale);
    // Omit non-serializable fields for the Client Component
    const serializableTool = toolRegistry['emoji-generator']

    const examples = locale === 'es' ? [
        'Nicho: "Fitness". Resultado → "💪 🏋️‍♂️ 🔥 🥗 🏃‍♀️", "🧘‍♀️ 🧘‍♂️ 🌿 ✨ 🤍".',
        'Nicho: "Gaming", Estilo: "Divertido". Resultado → "🎮 👾 🕹️ 🎧 💻", "🤪 🎲 🏆 🎯 🥇".',
    ] : [
        'Niche "Fitness". Output → "💪 🏋️‍♂️ 🔥 🥗 🏃‍♀️", "🧘‍♀️ 🧘‍♂️ 🌿 ✨ 🤍".',
        'Niche: "Gaming", Style: "Funny". Output → "🎮 👾 🕹️ 🎧 💻", "🤪 🎲 🏆 🎯 🥇".',
    ]

    const faq = locale === 'es' ? [
        { q: '¿Por qué son importantes los emojis?', a: 'Los emojis añaden personalidad, rompen bloques de texto aburridos y pueden aumentar significativamente la retención y el engagement.' },
        { q: '¿Dónde debo usar estos emojis?', a: 'Úsalos en tu biografía de Instagram, en las descripciones de TikTok o en los títulos de tus vídeos para resaltar puntos clave.' },
    ] : [
        { q: 'Why are emojis important?', a: 'Emojis add personality, break up boring blocks of text, and can significantly increase retention and engagement.' },
        { q: 'Where should I use these emojis?', a: 'Use them in your Instagram bio, TikTok captions, or video titles to highlight key points.' },
    ]

    const seoText = locale === 'es'
        ? 'Encuentra las mejores combinaciones de emojis para tu nicho. Generador de emojis con IA para hacer tus posts y biografías más atractivos.'
        : 'Find the best emoji combinations for your niche. AI emoji generator to make your posts and bios more engaging.'

    return (
        <ToolPageLayout
            tool={serializableTool}
            FormComponent={EmojiGeneratorForm}
            examples={examples}
            faq={faq}
            seoText={seoText}
        />
    )
}
