import { InferenceClient } from '@huggingface/inference'
import { getModelForPlan } from '@/lib/ai/generate'

const hf = new InferenceClient(process.env.HUGGINGFACE_API_KEY)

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
    if (!process.env.HUGGINGFACE_API_KEY) return buildFallback(caption, locale)

    if (!caption?.trim()) return null

    const perf = `${views.toLocaleString()} views · ${likes.toLocaleString()} likes · ${comments.toLocaleString()} comments`
    const es = isSpanish(caption, locale)
    const langNote = es ? ' Responde en español.' : ' Respond in English.'

    const prompt = es
        ? `Eres un estratega de contenido experto. Analiza este vídeo viral:

Descripción/Guión:
"${caption.slice(0, 600)}"

Rendimiento: ${perf}

Desglosa la estructura real de este vídeo específico y devuelve SOLO JSON válido:
{
  "hook": "la frase o acción de apertura que captura atención (extraída del texto real)",
  "structure": ["segmento 1", "segmento 2", "segmento 3"],
  "viral_elements": ["técnica específica del vídeo 1", "técnica específica 2", "técnica específica 3"],
  "viral_reasoning": "Por qué este vídeo concreto obtuvo alto engagement en 2-3 frases, basándote en su contenido real.",
  "replication_steps": [
    "1. Empieza con [tipo de apertura específica de este vídeo]",
    "2. [paso basado en la estructura real]",
    "3. [paso específico]",
    "4. [paso específico]",
    "5. [cierre basado en el vídeo real]"
  ]
}

Usa el contenido REAL del vídeo. No uses frases genéricas. Devuelve solo JSON.`
        : `You are an expert content strategist. Analyze this viral video:

Caption/Script:
"${caption.slice(0, 600)}"

Performance: ${perf}

Break down the ACTUAL structure of this specific video and return ONLY valid JSON:
{
  "hook": "the actual opening line or action that grabs attention (from the real text)",
  "structure": ["segment 1", "segment 2", "segment 3"],
  "viral_elements": ["specific technique from this video 1", "specific technique 2", "specific technique 3"],
  "viral_reasoning": "Why THIS specific video got high engagement in 2-3 sentences, based on its actual content.",
  "replication_steps": [
    "1. Open with [specific opening type from this video]",
    "2. [step based on actual structure]",
    "3. [specific step]",
    "4. [specific step]",
    "5. [closing based on the real video]"
  ]
}

Use the ACTUAL content from the video. No generic phrases. Return JSON only.`

    try {
        const model = getModelForPlan(plan)
        const completion = await hf.chatCompletion({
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

    // Too short to analyze — be honest
    if (cleanCaption.length < 30) {
        return {
            hook,
            structure: es ? ['Momento / Acción'] : ['Moment / Action'],
            viral_elements: es
                ? ['Contenido visual sin texto extenso', 'Impacto emocional directo', 'Brevedad']
                : ['Visual content without extended text', 'Direct emotional impact', 'Brevity'],
            viral_reasoning: es
                ? 'Vídeo con descripción muy breve. El impacto viral proviene del contenido visual o del momento capturado, no del texto.'
                : 'Short-caption video. Viral impact comes from the visual content or captured moment, not text.',
            replication_steps: es
                ? [
                    '1. Captura el momento clave en los primeros 3 segundos',
                    '2. Usa una descripción breve e impactante',
                    '3. Deja que el contenido visual genere el engagement',
                ]
                : [
                    '1. Capture the key moment in the first 3 seconds',
                    '2. Use a short, punchy description',
                    '3. Let the visual content drive engagement',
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

    return {
        hook,
        structure,
        viral_elements: [
            hasQuestion
                ? (es ? 'Abre con una pregunta para generar curiosidad' : 'Opens with a question to generate curiosity')
                : (es ? 'Declaración directa y contundente' : 'Bold, direct opening statement'),
            hasList
                ? (es ? 'Formato lista para fácil consumo' : 'List format for easy consumption')
                : (es ? 'Narrativa personal directa' : 'Direct personal narrative'),
            hasCtaPattern
                ? (es ? 'Llamada a la acción clara' : 'Strong call-to-action')
                : (es ? 'Contenido de valor directo' : 'Value-first approach'),
        ],
        viral_reasoning: es
            ? `Este vídeo funciona gracias a una apertura efectiva ("${hook.slice(0, 60)}") que conecta emocionalmente con la audiencia y entrega valor de forma directa.`
            : `This video works through an effective opening ("${hook.slice(0, 60)}") that emotionally connects with the audience and delivers value directly.`,
        replication_steps: es
            ? [
                `1. Abre con el mismo tipo de gancho: "${hook.slice(0, 60)}..."`,
                '2. Establece el tema o emoción central en los primeros 3 segundos',
                '3. Desarrolla el contenido principal de forma concisa y directa',
                '4. Añade un elemento personal o prueba para dar credibilidad',
                '5. Cierra con una acción clara para el espectador',
            ]
            : [
                `1. Open with the same hook pattern: "${hook.slice(0, 60)}..."`,
                '2. Establish the core theme or emotion in the first 3 seconds',
                '3. Develop the main content concisely and directly',
                '4. Add a personal element or proof for credibility',
                '5. Close with a clear action for the viewer',
            ],
    }
}
