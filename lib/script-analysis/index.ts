import OpenAI from 'openai'
import { getModelForPlan } from '@/lib/ai/generate'
import { LOCALE_ENGLISH_NAMES, toLocale } from '@/lib/i18n/locales'
import { getServerTranslator } from '@/lib/i18n/messages'

export interface ScriptStructure {
    hook: string
    structure: string[]         // e.g. ['Hook', 'Problem', 'Explanation', 'Example', 'CTA']
    viral_elements: string[]    // Specific techniques used
    viral_reasoning: string     // Why the video performed well
    replication_steps: string[] // Step-by-step guide to replicate the format
}

/**
 * Analyzes a viral video's caption/transcript to extract its script structure,
 * viral elements, and replication guide.
 */
export async function analyzeScript(
    caption: string,
    views: number,
    likes: number,
    comments: number,
    plan?: string,
    locale?: string
): Promise<ScriptStructure | null> {
    if (!process.env.GROQ_API_KEY) return buildFallback(caption, locale)

    if (!caption?.trim()) return null

    const perf = `${views.toLocaleString()} views · ${likes.toLocaleString()} likes · ${comments.toLocaleString()} comments`
    const langNote = ` Respond in ${LOCALE_ENGLISH_NAMES[toLocale(locale)]}.`

    const prompt = `You are an expert content strategist. Analyze this viral video:\n\nCaption/Script:\n"${caption.slice(0, 600)}"\n\nPerformance: ${perf}\n\nBreak down the ACTUAL structure of this specific video and return ONLY valid JSON:\n{\n  "hook": "the actual opening line or action that grabs attention (from the real text)",\n  "structure": ["segment 1", "segment 2", "segment 3"],\n  "viral_elements": ["specific technique from this video 1", "specific technique 2", "specific technique 3"],\n  "viral_reasoning": "Why THIS specific video got high engagement in 2-3 sentences, based on its actual content.",\n  "replication_steps": [\n    "1. Open with [specific opening type from this video]",\n    "2. [step based on actual structure]",\n    "3. [specific step]",\n    "4. [specific step]",\n    "5. [closing based on the real video]"\n  ]\n}\n\nUse the ACTUAL content from the video. No generic phrases. Return JSON only.`

    try {
        const groq = new OpenAI({
            apiKey: process.env.GROQ_API_KEY,
            baseURL: 'https://api.groq.com/openai/v1',
        })
        const model = getModelForPlan(plan)
        const completion = await groq.chat.completions.create({
            model,
            messages: [
                { role: 'system', content: `You are an expert content strategist. Return only valid JSON.${langNote}` },
                { role: 'user', content: prompt },
            ],
            temperature: 0.4,
            max_tokens: 700,
        })

        const raw = completion.choices[0]?.message?.content ?? ''
        const match = raw.match(/\{[\s\S]*\}/)
        if (!match) return buildFallback(caption, locale)

        return JSON.parse(match[0]) as ScriptStructure
    } catch {
        return buildFallback(caption, locale)
    }
}

async function buildFallback(caption: string, locale?: string): Promise<ScriptStructure> {
    const t = await getServerTranslator(toLocale(locale), 'analysis.script')
    const lines = caption.split('\n').filter(Boolean)
    const hook = lines[0]?.slice(0, 100) ?? caption.slice(0, 100)
    const cleanCaption = caption.trim()

    // Too short to analyze — be honest about the limitation
    if (cleanCaption.length < 50) {
        return {
            hook,
            structure: [t('short.structure')],
            viral_elements: [t('short.element_1'), t('short.element_2'), t('short.element_3')],
            viral_reasoning: t('short.reasoning', { hook: hook.slice(0, 60) }),
            replication_steps: [1, 2, 3, 4, 5].map(n => t(`short.step_${n}`)),
        }
    }

    const hasQuestion = caption.includes('?')
    const hasList = /\d\.|•|-/.test(caption)
    // Matches CTA verbs in any of the supported languages' most common forms
    const hasCtaPattern = /follow|subscribe|comment|link|bio|click|share|save|sígueme|seguir|comentar|enlace|compartir|guardar|comenta|suscrib/i.test(caption)

    const structure: string[] = [t('structure.hook')]
    if (hasQuestion) structure.push(t('structure.question'))
    if (hasList) structure.push(t('structure.list'))
    structure.push(t('structure.explanation'))
    if (hasCtaPattern) structure.push(t('structure.cta'))

    const viral_elements = [
        t(hasQuestion ? 'elements.question_opening' : 'elements.direct_opening'),
        t(hasList ? 'elements.list_format' : 'elements.personal_narrative'),
        t(hasCtaPattern ? 'elements.clear_cta' : 'elements.direct_value'),
    ]

    const hookPreview = hook.slice(0, 60)
    const hookSentenceType = t(hasQuestion ? 'hook_type.question' : 'hook_type.statement')
    const flags = {
        hookType: hookSentenceType,
        hook: hookPreview,
        structured: hasList ? 'yes' : 'no',
        question: hasQuestion ? 'yes' : 'no',
        cta: hasCtaPattern ? 'yes' : 'no',
    }

    return {
        hook,
        structure,
        viral_elements,
        viral_reasoning: t('reasoning', flags),
        replication_steps: [1, 2, 3, 4, 5].map(n => t(`steps.step_${n}`, flags)),
    }
}
