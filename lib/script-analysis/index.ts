import OpenAI from 'openai'
import { getModelForPlan } from '@/lib/ai/generate'

export interface ScriptStructure {
    hook: string
    structure: string[]         // e.g. ['Hook', 'Problem', 'Explanation', 'Example', 'CTA']
    viral_elements: string[]    // Specific techniques used
    viral_reasoning: string     // Why the video performed well
    replication_steps: string[] // Step-by-step guide to replicate the format
}

/** Detect language from content — true if Spanish */
function isSpanish(caption: string, locale?: string): boolean {
    if (locale === 'es') return true
    return /[áéíóúñ¡¿ü]/i.test(caption)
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
    const es = isSpanish(caption, locale)
    const langNote = es ? ' Responde en español.' : ' Respond in English.'

    const prompt = es
        ? `Eres un estratega de contenido experto. Analiza este vídeo viral:\n\nDescripción/Guión:\n"${caption.slice(0, 600)}"\n\nRendimiento: ${perf}\n\nDesglosa la estructura real de este vídeo específico y devuelve SOLO JSON válido:\n{\n  "hook": "la frase o acción de apertura que captura atención (extraída del texto real)",\n  "structure": ["segmento 1", "segmento 2", "segmento 3"],\n  "viral_elements": ["técnica específica del vídeo 1", "técnica específica 2", "técnica específica 3"],\n  "viral_reasoning": "Por qué este vídeo concreto obtuvo alto engagement en 2-3 frases, basándote en su contenido real.",\n  "replication_steps": [\n    "1. Empieza con [tipo de apertura específica de este vídeo]",\n    "2. [paso basado en la estructura real]",\n    "3. [paso específico]",\n    "4. [paso específico]",\n    "5. [cierre basado en el vídeo real]"\n  ]\n}\n\nUsa el contenido REAL del vídeo. No uses frases genéricas. Devuelve solo JSON.`
        : `You are an expert content strategist. Analyze this viral video:\n\nCaption/Script:\n"${caption.slice(0, 600)}"\n\nPerformance: ${perf}\n\nBreak down the ACTUAL structure of this specific video and return ONLY valid JSON:\n{\n  "hook": "the actual opening line or action that grabs attention (from the real text)",\n  "structure": ["segment 1", "segment 2", "segment 3"],\n  "viral_elements": ["specific technique from this video 1", "specific technique 2", "specific technique 3"],\n  "viral_reasoning": "Why THIS specific video got high engagement in 2-3 sentences, based on its actual content.",\n  "replication_steps": [\n    "1. Open with [specific opening type from this video]",\n    "2. [step based on actual structure]",\n    "3. [specific step]",\n    "4. [specific step]",\n    "5. [closing based on the real video]"\n  ]\n}\n\nUse the ACTUAL content from the video. No generic phrases. Return JSON only.`

    try {
        const groq = new OpenAI({
            apiKey: process.env.GROQ_API_KEY,
            baseURL: 'https://api.groq.com/openai/v1',
        })
        const model = getModelForPlan(plan)
        const completion = await groq.chat.completions.create({
            model,
            messages: [
                { role: 'system', content: `Eres un estratega de contenido experto. Devuelve solo JSON válido.${langNote}` },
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

function buildFallback(caption: string, locale?: string): ScriptStructure {
    const es = isSpanish(caption, locale)
    const lines = caption.split('\n').filter(Boolean)
    const hook = lines[0]?.slice(0, 100) ?? caption.slice(0, 100)
    const cleanCaption = caption.trim()

    // Too short to analyze — be honest about the limitation
    if (cleanCaption.length < 50) {
        return {
            hook,
            structure: es ? ['Momento / Acción visual'] : ['Visual moment / Action'],
            viral_elements: es
                ? ['Contenido visual impactante sin texto de guión', 'El gancho viral es visual, no textual', 'Brevedad y contundencia']
                : ['Impactful visual content without script text', 'The viral hook is visual, not textual', 'Brevity and punch'],
            viral_reasoning: es
                ? `Este vídeo tiene una descripción muy breve ("${hook.slice(0, 60)}"). El elemento viral es visual o auditivo. Para replicarlo, enfócate en el formato visual, el ritmo y la emoción que transmite.`
                : `This video has a very short caption ("${hook.slice(0, 60)}"). The viral element is visual or auditory. To replicate it, focus on the visual format, pacing, and emotion conveyed.`,
            replication_steps: es
                ? [
                    '1. Identifica el formato visual del vídeo (baile, reacción, transformación, momento, etc.)',
                    '2. Captura el momento clave en los primeros 2-3 segundos sin contexto previo',
                    '3. Usa una descripción corta e impactante — menos es más',
                    '4. El sonido/música es crucial: usa el mismo audio tendencia si es posible',
                    '5. No expliques — muestra. El espectador debe entender sin leer',
                ]
                : [
                    '1. Identify the visual format of the video (dance, reaction, transformation, moment, etc.)',
                    '2. Capture the key moment in the first 2-3 seconds with no prior context',
                    '3. Use a short, punchy caption — less is more',
                    '4. Audio/music is crucial: use the same trending audio if possible',
                    '5. Don\'t explain — show. The viewer should understand without reading',
                ],
        }
    }

    const hasQuestion = caption.includes('?')
    const hasList = /\d\.|•|-/.test(caption)
    const hasCtaPattern = es
        ? /sígueme|seguir|comentar|enlace|bio|click|compartir|guardar|comenta|suscrib/i.test(caption)
        : /follow|subscribe|comment|link|bio|click|share|save/i.test(caption)

    const structure: string[] = [es ? 'Gancho' : 'Hook']
    if (hasQuestion) structure.push(es ? 'Pregunta / Problema' : 'Problem / Question')
    if (hasList) structure.push(es ? 'Lista / Desglose' : 'List / Breakdown')
    structure.push(es ? 'Desarrollo' : 'Explanation')
    if (hasCtaPattern) structure.push('CTA')

    // Build viral elements based on detected signals
    const viral_elements: string[] = []
    if (hasQuestion) viral_elements.push(es ? 'Abre con pregunta para generar curiosidad' : 'Opens with question to spark curiosity')
    else viral_elements.push(es ? 'Apertura directa y contundente' : 'Direct, punchy opening')
    if (hasList) viral_elements.push(es ? 'Formato lista: fácil de consumir y guardar' : 'List format: easy to consume and save')
    else viral_elements.push(es ? 'Narrativa personal que conecta emocionalmente' : 'Personal narrative that connects emotionally')
    if (hasCtaPattern) viral_elements.push(es ? 'Llamada a la acción clara al final' : 'Clear call-to-action at the end')
    else viral_elements.push(es ? 'Entrega de valor directo sin relleno' : 'Direct value delivery without filler')

    // Build replication steps specific to this content
    const hookPreview = hook.slice(0, 60)
    const hookSentenceType = hasQuestion
        ? (es ? 'pregunta directa' : 'direct question')
        : (es ? 'declaración impactante' : 'bold statement')

    return {
        hook,
        structure,
        viral_elements,
        viral_reasoning: es
            ? `Este vídeo funciona gracias a una apertura efectiva con ${hookSentenceType} ("${hookPreview}...") que conecta con la audiencia y entrega valor${hasList ? ' de forma estructurada' : ' de forma directa'}.`
            : `This video works through an effective ${hookSentenceType} opening ("${hookPreview}...") that connects with the audience and delivers value${hasList ? ' in a structured way' : ' directly'}.`,
        replication_steps: es
            ? [
                `1. Abre con un ${hookSentenceType} adaptado a tu nicho — inspírate en: "${hookPreview}..."`,
                `2. Establece el tema central en los primeros 3 segundos${hasQuestion ? ' respondiendo tu propia pregunta' : ''}`,
                `3. ${hasList ? 'Desarrolla cada punto de la lista con un ejemplo concreto' : 'Desarrolla el contenido principal de forma concisa (máx. 30-45s)'}`,
                '4. Añade un elemento personal o dato concreto para dar credibilidad',
                `5. ${hasCtaPattern ? 'Incluye una llamada a la acción clara y específica' : 'Cierra con una afirmación o pregunta que invite a comentar'}`,
            ]
            : [
                `1. Open with a ${hookSentenceType} adapted to your niche — take inspiration from: "${hookPreview}..."`,
                `2. Establish the core topic in the first 3 seconds${hasQuestion ? ' by answering your own question' : ''}`,
                `3. ${hasList ? 'Develop each list point with a concrete example' : 'Develop the main content concisely (max 30-45s)'}`,
                '4. Add a personal element or specific data point for credibility',
                `5. ${hasCtaPattern ? 'Include a clear, specific call-to-action' : 'Close with a statement or question that invites comments'}`,
            ],
    }
}
