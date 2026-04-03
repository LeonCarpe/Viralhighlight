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
    /** Visual description of what's happening in the video (from thumbnail via Groq vision) */
    visual_description?: string | null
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

    // ── Instagram: shortcode → CDN → ffmpeg → Whisper via instagram-service ───
    if (platform === 'instagram' && videoId && /^[A-Za-z0-9_-]{6,30}$/.test(videoId)) {
        const spoken = await transcribeViaService(videoId, locale)
        if (spoken) {
            const estimated_script = await aiExpandScript(spoken, platform, plan, locale)
            return {
                caption, spoken_words: spoken, on_screen_text,
                estimated_script,
                transcript: spoken,
                source: 'whisper',
            }
        }
    }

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

const CHUNK_BYTES = 20 * 1024 * 1024   // 20 MB per chunk (Groq limit is 25 MB)
const MAX_VIDEO_BYTES = 120 * 1024 * 1024  // download up to 120 MB total

async function transcribeWithWhisper(videoUrl: string, locale?: string): Promise<string | null> {
    if (!process.env.GROQ_API_KEY) return null

    try {
        // ── Priority: extract audio-only via instagram-service (ffmpeg) ──────────
        // Audio-only MP3 is ~3-5 MB vs 20-120 MB for the full video.
        const audioBuffer = await extractAudioViaService(videoUrl)
        if (audioBuffer) {
            console.log(`[whisper] audio via instagram-service (${(audioBuffer.byteLength / 1024).toFixed(0)} KB)`)
            return await sendToWhisper(audioBuffer, locale, false, 'audio/mpeg', 'audio.mp3')
        }

        // ── Fallback: download video chunks directly ──────────────────────────
        // Step 1: probe total size with HEAD request
        const head = await fetch(videoUrl, {
            method: 'HEAD',
            headers: { 'User-Agent': 'Mozilla/5.0' },
            signal: AbortSignal.timeout(8_000),
        }).catch(() => null)

        const totalSize = parseInt(head?.headers.get('content-length') ?? '0')
        const acceptsRanges = head?.headers.get('accept-ranges') === 'bytes'

        // If small enough for a single request, send directly
        if (!totalSize || totalSize <= CHUNK_BYTES) {
            const buffer = await downloadBytes(videoUrl, 0, CHUNK_BYTES)
            if (!buffer) return null
            return await sendToWhisper(buffer, locale)
        }

        // Step 2: download in chunks and transcribe in parallel
        if (!acceptsRanges) {
            // Server doesn't support Range — download first chunk only
            const buffer = await downloadBytes(videoUrl, 0, CHUNK_BYTES)
            if (!buffer) return null
            return await sendToWhisper(buffer, locale)
        }

        const cappedSize = Math.min(totalSize, MAX_VIDEO_BYTES)
        const chunkCount  = Math.ceil(cappedSize / CHUNK_BYTES)
        console.log(`[whisper] Video ${(totalSize / 1024 / 1024).toFixed(1)} MB → ${chunkCount} chunk(s) of ${CHUNK_BYTES / 1024 / 1024} MB`)

        // Download all chunks in parallel
        const downloadPromises = Array.from({ length: chunkCount }, (_, i) => {
            const start = i * CHUNK_BYTES
            const end   = Math.min(start + CHUNK_BYTES - 1, cappedSize - 1)
            return downloadBytes(videoUrl, start, end - start + 1)
        })
        const buffers = await Promise.all(downloadPromises)

        // Transcribe all valid chunks in parallel
        // Note: MP4 chunks after the first lack the moov header —
        // Whisper may partially decode them. We keep whatever it returns.
        const transcribePromises = buffers.map((buf, i) =>
            buf ? sendToWhisper(buf, locale, i > 0).catch(() => null) : Promise.resolve(null)
        )
        const parts = await Promise.all(transcribePromises)

        const combined = parts.filter(Boolean).join(' ').trim()
        return combined || null

    } catch (e) {
        console.warn('[whisper] Failed:', (e as Error).message)
        return null
    }
}

async function downloadBytes(url: string, start: number, length: number): Promise<ArrayBuffer | null> {
    try {
        const end = start + length - 1
        const res = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0',
                'Range': `bytes=${start}-${end}`,
            },
            signal: AbortSignal.timeout(30_000),
        })
        if (!res.ok && res.status !== 206) return null
        return res.arrayBuffer()
    } catch {
        return null
    }
}

async function sendToWhisper(
    buffer: ArrayBuffer,
    locale?: string,
    isSubsequentChunk = false,
    mimeOverride?: string,
    filenameOverride?: string,
): Promise<string | null> {
    const formData = new FormData()
    // Subsequent chunks lack MP4 headers — try as raw audio (Whisper is lenient)
    const mimeType = mimeOverride ?? (isSubsequentChunk ? 'audio/mp4' : 'video/mp4')
    const filename  = filenameOverride ?? (isSubsequentChunk ? 'chunk.m4a' : 'reel.mp4')
    formData.append('file', new Blob([buffer], { type: mimeType }), filename)
    formData.append('model', 'whisper-large-v3-turbo')
    formData.append('response_format', 'text')
    if (locale === 'es') formData.append('language', 'es')

    const res = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${process.env.GROQ_API_KEY!}` },
        body: formData,
        signal: AbortSignal.timeout(30_000),
    })

    if (!res.ok) {
        if (!isSubsequentChunk) {
            console.warn(`[whisper] Groq error ${res.status}: ${(await res.text()).slice(0, 200)}`)
        }
        return null
    }

    return (await res.text()).trim() || null
}

/** Calls instagram-service /extract-audio (ffmpeg) to get MP3-only — much smaller than the full video */
async function extractAudioViaService(videoUrl: string): Promise<ArrayBuffer | null> {
    const base   = process.env.INSTAGRAM_SERVICE_URL
    const secret = process.env.INSTAGRAM_SERVICE_SECRET
    if (!base) return null

    try {
        const headers: Record<string, string> = { 'Content-Type': 'application/json' }
        if (secret) headers['Authorization'] = `Bearer ${secret}`

        const res = await fetch(`${base.replace(/\/$/, '')}/extract-audio`, {
            method: 'POST',
            headers,
            body: JSON.stringify({ videoUrl }),
            signal: AbortSignal.timeout(60_000),
        })

        if (!res.ok) return null
        return res.arrayBuffer()
    } catch {
        return null
    }
}

// ── instagram-service transcription ──────────────────────────────────────────

/** Calls instagram-service /transcribe/:shortcode to get a real Whisper transcript */
async function transcribeViaService(shortcode: string, locale?: string): Promise<string | null> {
    const base   = process.env.INSTAGRAM_SERVICE_URL
    const secret = process.env.INSTAGRAM_SERVICE_SECRET
    if (!base) return null

    try {
        const headers: Record<string, string> = {}
        if (secret) headers['Authorization'] = `Bearer ${secret}`

        const qs  = locale ? `?locale=${locale}` : ''
        const res = await fetch(`${base.replace(/\/$/, '')}/transcribe/${encodeURIComponent(shortcode)}${qs}`, {
            headers,
            signal: AbortSignal.timeout(60_000),
        })

        if (!res.ok) return null
        const data = await res.json() as { transcript?: string }
        return data.transcript?.trim() || null
    } catch {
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

// ── Groq vision — visual description ─────────────────────────────────────────

/**
 * Uses Groq Llama 4 Scout (multimodal) to visually describe what's happening
 * in a video thumbnail. Falls back gracefully when thumbnail is unavailable.
 */
export async function describeVideoVisually(
    thumbnailUrl: string,
    locale?: string,
): Promise<string | null> {
    if (!process.env.GROQ_API_KEY || !thumbnailUrl) return null

    try {
        // Determine Referer based on CDN origin
        let referer = 'https://www.instagram.com/'
        if (thumbnailUrl.includes('tiktok'))  referer = 'https://www.tiktok.com/'
        if (thumbnailUrl.includes('ytimg.com') || thumbnailUrl.includes('yt3.ggpht')) referer = 'https://www.youtube.com/'

        const imgRes = await fetch(thumbnailUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Referer': referer,
                'Accept': 'image/webp,image/apng,image/*,*/*;q=0.8',
            },
            signal: AbortSignal.timeout(10_000),
        })
        if (!imgRes.ok) return null

        const contentType = imgRes.headers.get('content-type') ?? 'image/jpeg'
        const imgBuffer   = await imgRes.arrayBuffer()
        const base64      = Buffer.from(imgBuffer).toString('base64')
        const dataUri     = `data:${contentType.split(';')[0]};base64,${base64}`

        const es = locale === 'es'
        const prompt = es
            ? 'Eres coach de contenido viral. Analiza este frame de vídeo y escribe notas de actuación en primera persona para recrearlo: ¿qué está pasando y por qué es impactante?, ¿cuál es la energía o tono emocional del creador?, ¿qué objetos, gestos o textos en pantalla son clave? 2-4 frases como si guiaras a alguien a grabar este vídeo.'
            : 'You are a viral content coach. Analyze this video frame and write first-person acting notes to recreate it: what is happening and why is it impactful?, what is the creator\'s energy or emotional tone?, what objects, gestures, or on-screen text are key? 2-4 sentences as if coaching someone to film this video.'

        const groq = new OpenAI({ apiKey: process.env.GROQ_API_KEY, baseURL: 'https://api.groq.com/openai/v1' })
        const completion = await groq.chat.completions.create({
            model: 'meta-llama/llama-4-scout-17b-16e-instruct',
            messages: [{
                role: 'user',
                content: [
                    { type: 'image_url', image_url: { url: dataUri } },
                    { type: 'text', text: prompt },
                ],
            }],
            temperature: 0.3,
            max_tokens: 200,
        })

        return completion.choices[0]?.message?.content?.trim() ?? null
    } catch (e) {
        console.warn('[vision] describeVideoVisually failed:', (e as Error).message)
        return null
    }
}
