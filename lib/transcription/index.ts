import OpenAI from 'openai'
import { getModelForPlan } from '@/lib/ai/generate'
import { fetchYouTubeDescription } from '@/lib/social/youtube'

export interface TranscriptResult {
    transcript: string
    caption: string
    on_screen_text: string[]
    source: 'youtube_description' | 'caption_text' | 'ai_estimated'
}

/**
 * Retrieves or estimates the transcript for a social media video.
 *
 * YouTube: Uses the video description as the primary transcript source.
 *
 * Instagram / TikTok:
 *   1. If the caption has enough real text (>250 chars cleaned), use it directly.
 *      Many creators write their full script in the caption.
 *   2. Otherwise, use AI to generate a script specifically tied to the caption content.
 *      This is an ESTIMATE, not an actual audio transcript.
 */
export async function transcribeVideo(
    videoId: string,
    platform: string,
    caption: string = '',
    plan?: string,
    locale?: string
): Promise<TranscriptResult> {
    const hashtags = Array.from(new Set(Array.from((caption.match(/#\w+/g) ?? []))))
    const on_screen_text = hashtags.map(h => h.slice(1))

    // YouTube: Use description if available (often contains timestamps + spoken content)
    if (platform === 'youtube') {
        const description = await fetchYouTubeDescription(videoId)
        if (description && description.length > 100) {
            return { transcript: description, caption, on_screen_text, source: 'youtube_description' }
        }
    }

    // If caption has substantial real text, return it cleaned (many creators put the full script in caption)
    const captionBody = caption
        .replace(/#\w+/g, '')         // strip hashtags
        .replace(/@\w[\w.]+/g, '')    // strip @mentions
        .replace(/https?:\/\/\S+/g, '') // strip URLs
        .replace(/\s{2,}/g, ' ')
        .trim()

    if (captionBody.length > 250) {
        return { transcript: captionBody, caption, on_screen_text, source: 'caption_text' }
    }

    // Fallback: AI-estimated script, specific to this video's content
    const transcript = await aiEstimateTranscript(captionBody || caption, platform, plan, locale)

    return { transcript, caption, on_screen_text, source: 'ai_estimated' }
}

async function aiEstimateTranscript(caption: string, platform: string, plan?: string, locale?: string): Promise<string> {
    if (!process.env.GROQ_API_KEY) return caption

    const es = locale === 'es' || /[áéíóúñ¡¿ü]/i.test(caption)
    const captionForPrompt = caption.slice(0, 400)

    const prompt = es
        ? `Reel viral de Instagram con esta descripción del creador: "${captionForPrompt}"

Escribe el guión verbal del vídeo (120-180 palabras):
- Primera persona, tono conversacional
- Empieza con un gancho directo que refleje exactamente el tema de la descripción
- Desarrolla los puntos, productos, ideas o situaciones CONCRETAS que menciona la descripción
- NO uses fórmulas genéricas como "Hola a todos" o "Bienvenidos"
- Si la descripción tiene poco texto, inventa lo mínimo — sé honesto diciendo "probablemente el creador..."
- Solo el guión, sin explicaciones adicionales`
        : `Viral Instagram reel with this creator caption: "${captionForPrompt}"

Write the video's verbal script (120-180 words):
- First person, conversational tone
- Open with a direct hook that specifically reflects the caption topic
- Develop the exact concepts, products, situations, or ideas mentioned in the caption
- Do NOT use generic openers like "Hey everyone" or "Welcome back"
- If the caption has little text, be honest: start with "The creator likely..."
- Script only, no additional explanations`

    try {
        const groq = new OpenAI({
            apiKey: process.env.GROQ_API_KEY,
            baseURL: 'https://api.groq.com/openai/v1',
        })
        const model = getModelForPlan(plan)
        const completion = await groq.chat.completions.create({
            model,
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.7,
            max_tokens: 400,
        })
        return completion.choices[0]?.message?.content?.trim() ?? caption
    } catch {
        return caption
    }
}
