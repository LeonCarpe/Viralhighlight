import OpenAI from 'openai'
import { getModelForPlan } from '@/lib/ai/generate'

export type HookType =
    | 'curiosity'
    | 'question'
    | 'bold_statement'
    | 'list'
    | 'story'
    | 'emotional'
    | 'contrarian'
    | 'transformation'

export interface HookAnalysis {
    hook_text: string           // The actual hook sentence(s)
    hook_type: HookType
    hook_strength_score: number // 0–10
    hook_explanation: string    // Why it works
}

/**
 * Analyzes the opening of a video caption or transcript to detect the hook pattern.
 * Uses the first ~300 characters, which corresponds to the first 3–5 seconds of speech.
 */
export async function detectHook(
    caption: string,
    transcript?: string,
    plan?: string,
    locale?: string
): Promise<HookAnalysis | null> {
    if (!process.env.GROQ_API_KEY) return buildFallback(caption, locale)

    const text = transcript ?? caption
    if (!text?.trim()) return null

    // Analyse the opening — first 300 chars ≈ 3–5 seconds of speech
    const opening = text.slice(0, 300)
    const langNote = locale === 'es' ? ' Respond in Spanish.' : ' Respond in English.'

    const prompt = `You are a viral content analyst. Analyze this video opening:\n\n"${opening}"\n\nIdentify:\n1. The hook text (first 1-2 sentences that grab attention)\n2. Hook type: one of [curiosity, question, bold_statement, list, story, emotional, contrarian, transformation]\n3. Hook strength score: 0-10 (10 = extremely compelling)\n4. Brief explanation (1 sentence)\n\nReturn ONLY valid JSON, no other text:\n{"hook_text":"...","hook_type":"...","hook_strength_score":8,"hook_explanation":"..."}`

    try {
        const groq = new OpenAI({
            apiKey: process.env.GROQ_API_KEY,
            baseURL: 'https://api.groq.com/openai/v1',
        })
        const model = getModelForPlan(plan)
        const completion = await groq.chat.completions.create({
            model,
            messages: [
                { role: 'system', content: `You are an expert viral content analyst. Return only valid JSON.${langNote}` },
                { role: 'user', content: prompt },
            ],
            temperature: 0.3,
            max_tokens: 300,
        })

        const raw = completion.choices[0]?.message?.content ?? ''
        const match = raw.match(/\{[\s\S]*?\}/)
        if (!match) return buildFallback(caption, locale)

        const parsed = JSON.parse(match[0]) as HookAnalysis
        return parsed
    } catch {
        return buildFallback(caption, locale)
    }
}

/** Deterministic fallback when AI is unavailable */
function buildFallback(caption: string, locale?: string): HookAnalysis {
    const opening = caption.slice(0, 120)
    const es = locale === 'es' || /[áéíóúñ¡¿ü]/i.test(caption)
    let hook_type: HookType = 'bold_statement'

    if (opening.includes('?')) hook_type = 'question'
    else if (/nunca|nadie|para|aviso|cuidado|never|nobody|stop|warning/i.test(opening)) hook_type = 'contrarian'
    else if (/\d+\s+(formas?|consejos?|razones?|cosas?|tips?|ways?|reasons?|things?)/i.test(opening)) hook_type = 'list'
    else if (/fui|estaba|perdí|gané|me pasó|i (was|went|lost|gained)/i.test(opening)) hook_type = 'story'
    else if (/cómo|así es como|how i|transform|went from/i.test(opening)) hook_type = 'transformation'
    else if (/imagina|qué pasaría|y si|imagine|what if/i.test(opening)) hook_type = 'curiosity'
    else if (/amor|miedo|lloré|increíble|emocionante|love|fear|cried|incredible|shocking/i.test(opening)) hook_type = 'emotional'

    // Score based on detected signals
    let hook_strength_score = 5
    if (opening.includes('?')) hook_strength_score = 7
    if (/\d+/.test(opening)) hook_strength_score = Math.max(hook_strength_score, 7)
    if (opening.length > 60) hook_strength_score = Math.max(hook_strength_score, 6)
    if (hook_type === 'contrarian' || hook_type === 'emotional') hook_strength_score = 8

    const explanations: Record<HookType, [string, string]> = {
        question:       ['Genera curiosidad inmediata con una pregunta que el espectador quiere responder.', 'Generates immediate curiosity with a question the viewer wants to answer.'],
        contrarian:     ['Rompe expectativas con una idea que va contra la creencia común.', 'Breaks expectations with an idea that goes against common belief.'],
        list:           ['El formato de lista promete valor concreto y fácil de consumir.', 'List format promises concrete, easy-to-consume value.'],
        story:          ['La narrativa personal crea conexión emocional desde el primer segundo.', 'Personal narrative creates emotional connection from the first second.'],
        transformation: ['El arco de transformación genera aspiración y curiosidad sobre el resultado.', 'Transformation arc generates aspiration and curiosity about the outcome.'],
        curiosity:      ['Plantea un escenario que activa la curiosidad y mantiene al espectador enganchado.', 'Sets up a scenario that activates curiosity and keeps the viewer hooked.'],
        bold_statement: ['Declaración directa que captura atención y establece autoridad de inmediato.', 'Direct statement that captures attention and establishes authority immediately.'],
        emotional:      ['Apela a la emoción del espectador creando una conexión inmediata.', 'Appeals to the viewer\'s emotion creating an immediate connection.'],
    }

    return {
        hook_text: opening.split('\n')[0].slice(0, 100),
        hook_type,
        hook_strength_score,
        hook_explanation: es ? explanations[hook_type][0] : explanations[hook_type][1],
    }
}
