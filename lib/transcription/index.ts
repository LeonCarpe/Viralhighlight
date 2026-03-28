import OpenAI from 'openai'
import { getModelForPlan } from '@/lib/ai/generate'
import { fetchYouTubeDescription } from '@/lib/social/youtube'

function isCdnVideoUrl(url: string): boolean {
    if (!url) return false
    return url.includes('cdninstagram.com') || url.includes('fbcdn.net') ||
           url.includes('tiktokcdn.com') || url.includes('tiktok-cdn') ||
           (url.includes('.mp4') && !url.includes('instagram.com/'))
}

export interface TranscriptResult {
    /** Raw post caption */
    caption: string
    /** Actual spoken words from Whisper audio transcription — null when unavailable */
    spoken_words: string | null
    /** AI-generated script for replication (uses spoken_words if available, else caption) */
    estimated_script: string | null
    /** For backward compat — same as spoken_words ?? estimated_script ?? caption */
    transcript: string
    on_screen_text: string[]
    source: 'youtube_description' | 'whisper' | 'caption_text' | 'ai_estimated'
}

/**
 * Three-layer transcript pipeline:
 *  1. spoken_words  — actual audio via Groq Whisper (requires CDN video URL)
 *  2. transcript    — best available text for script replication
 *  3. estimated_script — AI script for replication (uses spoken words when available)
 */
export async function transcribeVideo(
    videoId: string,
    platform: string,
    caption: string = '',
    videoUrl?: string,
    plan?: string,
    locale?: string
): Promise<TranscriptResult> {
    const hashtags = Array.from(new Set(Array.from((caption.match(/#\w+/g) ?? []))))
    const on_screen_text = hashtags.map(h => h.slice(1))

    // ── YouTube: description ──────────────────────────────────────────────────
    if (platform === 'youtube') {
        const description = await fetchYouTubeDescription(videoId)
        if (description && description.length > 100) {
            return {
                caption, spoken_words: null, on_screen_text,
                estimated_script: description,
                transcript: description,
                source: 'youtube_description',
            }
        }
    }

    // ── Whisper: actual audio transcription ───────────────────────────────────
    const spoken_words = (videoUrl && isCdnVideoUrl(videoUrl))
        ? await transcribeWithWhisper(videoUrl, locale)
        : null

    if (spoken_words) {
        // We have real audio — generate acting script from it
        const estimated_script = await aiExpandScript(spoken_words, platform, plan, locale)
        return {
            caption, spoken_words, on_screen_text,
            estimated_script,
            transcript: spoken_words,
            source: 'whisper',
        }
    }

    // ── No audio access: use caption text ────────────────────────────────────
    const captionBody = caption
        .replace(/#\w+/g, '')
        .replace(/@\w[\w.]+/g, '')
        .replace(/https?:\/\/\S+/g, '')
        .replace(/\s{2,}/g, ' ')
        .trim()

    if (captionBody.length > 250) {
        // Caption is the script itself — no AI needed
        return {
            caption, spoken_words: null, on_screen_text,
            estimated_script: captionBody,
            transcript: captionBody,
            source: 'caption_text',
        }
    }

    // ── AI estimate from caption ──────────────────────────────────────────────
    const estimated_script = await aiEstimateScript(captionBody || caption, platform, plan, locale)
    return {
        caption, spoken_words: null, on_screen_text,
        estimated_script,
        transcript: estimated_script ?? caption,
        source: 'ai_estimated',
    }
}

// ── Whisper via Groq ──────────────────────────────────────────────────────────

async function transcribeWithWhisper(videoUrl: string, locale?: string): Promise<string | null> {
    if (!process.env.GROQ_API_KEY) return null
    const MAX_BYTES = 24 * 1024 * 1024   // 24 MB — Groq limit is 25 MB

    try {
        // Always request only the first 24 MB via Range header.
        // For short reels this downloads the full file; for long/heavy videos
        // it downloads the first chunk which contains enough audio for Whisper.
        const videoRes = await fetch(videoUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0',
                'Range': `bytes=0-${MAX_BYTES - 1}`,
            },
            signal: AbortSignal.timeout(25_000),
        })
        // 200 = full file fits, 206 = partial (Range accepted), both are fine
        if (!videoRes.ok && videoRes.status !== 206) return null

        const buffer = await videoRes.arrayBuffer()
        if (videoRes.status === 206) {
            console.log(`[whisper] Video >24 MB — using first ${(buffer.byteLength / 1024 / 1024).toFixed(1)} MB for transcription`)
        }

        const formData = new FormData()
        formData.append('file', new Blob([buffer], { type: 'video/mp4' }), 'reel.mp4')
        formData.append('model', 'whisper-large-v3-turbo')
        formData.append('response_format', 'text')
        if (locale === 'es') formData.append('language', 'es')

        const res = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${process.env.GROQ_API_KEY}` },
            body: formData,
            signal: AbortSignal.timeout(30_000),
        })

        if (!res.ok) {
            console.warn(`[whisper] Groq error ${res.status}: ${(await res.text()).slice(0, 200)}`)
            return null
        }

        const text = await res.text()
        return text.trim() || null
    } catch (e) {
        console.warn('[whisper] Failed:', (e as Error).message)
        return null
    }
}

// ── AI helpers ────────────────────────────────────────────────────────────────

/** Expands an actual audio transcript into a full acting script */
async function aiExpandScript(spokenWords: string, platform: string, plan?: string, locale?: string): Promise<string | null> {
    if (!process.env.GROQ_API_KEY) return spokenWords

    const es = locale === 'es' || /[áéíóúñ¡¿ü]/i.test(spokenWords)
    const prompt = es
        ? `Este es el guión hablado de un reel de Instagram:\n\n"${spokenWords.slice(0, 800)}"\n\nConviértelo en un guión de actuación completo con:\n- El texto hablado limpio y estructurado por secciones (Gancho / Desarrollo / CTA)\n- Indicaciones de tono o énfasis entre corchetes cuando sea relevante\n- No añadas nada que no esté en el texto original\n- Solo el guión, sin explicaciones`
        : `This is the spoken script of an Instagram reel:\n\n"${spokenWords.slice(0, 800)}"\n\nConvert it into a full acting script with:\n- Clean spoken text structured by sections (Hook / Body / CTA)\n- Tone or emphasis cues in brackets where relevant\n- Do not add anything not in the original text\n- Script only, no explanations`

    try {
        const groq = new OpenAI({ apiKey: process.env.GROQ_API_KEY, baseURL: 'https://api.groq.com/openai/v1' })
        const completion = await groq.chat.completions.create({
            model: getModelForPlan(plan),
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.3,
            max_tokens: 600,
        })
        return completion.choices[0]?.message?.content?.trim() ?? spokenWords
    } catch {
        return spokenWords
    }
}

/** Estimates a script from a short caption when no audio is available */
async function aiEstimateScript(caption: string, platform: string, plan?: string, locale?: string): Promise<string | null> {
    if (!process.env.GROQ_API_KEY || !caption.trim()) return null

    const es = locale === 'es' || /[áéíóúñ¡¿ü]/i.test(caption)
    const prompt = es
        ? `Reel de Instagram con esta descripción: "${caption.slice(0, 400)}"\n\nEscribe el guión verbal estimado (120-180 palabras):\n- Primera persona, tono conversacional\n- Empieza con un gancho que refleje el tema específico de la descripción\n- Usa los conceptos, productos o ideas concretas de la descripción\n- NO uses "Hola a todos" ni fórmulas genéricas\n- Solo el guión, sin explicaciones`
        : `Instagram reel with this caption: "${caption.slice(0, 400)}"\n\nWrite the estimated verbal script (120-180 words):\n- First person, conversational tone\n- Open with a hook specific to the caption topic\n- Use the exact concepts, products, or ideas from the caption\n- Do NOT use "Hey everyone" or generic openers\n- Script only, no explanations`

    try {
        const groq = new OpenAI({ apiKey: process.env.GROQ_API_KEY, baseURL: 'https://api.groq.com/openai/v1' })
        const completion = await groq.chat.completions.create({
            model: getModelForPlan(plan),
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.7,
            max_tokens: 400,
        })
        return completion.choices[0]?.message?.content?.trim() ?? null
    } catch {
        return null
    }
}
