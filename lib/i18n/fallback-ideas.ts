import { toLocale } from './locales'
import { getServerTranslator } from './messages'

export interface FallbackIdea {
    title: string
    hook: string
    script_outline: string[]
    content_angle: string
}

// Template ideas used when the AI provider is unavailable. Copy lives in messages under fallback_ideas.<set>
export async function buildFallbackIdeas(
    set: 'library' | 'radar',
    topic: string | null,
    locale: string,
    count: number,
): Promise<FallbackIdea[]> {
    const t = await getServerTranslator(toLocale(locale), `fallback_ideas.${set}`)
    const subject = topic || t('default_topic')
    return Array.from({ length: count }, (_, i) => ({
        title: t(`idea_${i + 1}.title`, { topic: subject }),
        hook: t(`idea_${i + 1}.hook`, { topic: subject }),
        script_outline: t(`idea_${i + 1}.outline`).split('|').map(step => step.trim()),
        content_angle: t(`idea_${i + 1}.angle`),
    }))
}
