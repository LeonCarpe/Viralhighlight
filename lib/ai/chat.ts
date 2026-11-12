import OpenAI from 'openai'

// Groq limits tokens per model per day, so each extra model is extra capacity when one runs out.
// These are all the chat-capable models the account exposes (the rest are speech, TTS or safety classifiers).
export const GROQ_MODELS = ['openai/gpt-oss-20b', 'openai/gpt-oss-120b', 'qwen/qwen3.8-27b']

/** Multimodal model used for frame/thumbnail descriptions */
export const GROQ_VISION_MODEL = 'qwen/qwen3.8-27b'

export type ChatContent =
    string | Array<{ type: 'text'; text: string } | { type: 'image_url'; image_url: { url: string } }>
export type ChatMessage = { role: 'system' | 'user'; content: ChatContent }

export interface ChatOptions {
    messages: ChatMessage[]
    temperature: number
    maxTokens: number
    /** Tried first; the other models follow in order */
    preferredModel?: string
    /** Restrict the Groq models (e.g. vision). Disables the Hugging Face fallback. */
    models?: string[]
}

export interface ChatResult {
    content: string
    model: string
}

const stripThinking = (text: string | null | undefined) => (text ?? '').replace(/<think>[\s\S]*?<\/think>/g, '').trim()

// Last resort when every Groq model fails. Needs HUGGINGFACE_API_KEY with Inference Providers credits;
// without them the call fails fast and the caller sees the same "unavailable" result as before.
async function chatWithHuggingFace(options: ChatOptions): Promise<ChatResult | null> {
    if (!process.env.HUGGINGFACE_API_KEY) return null
    const model = process.env.HF_FALLBACK_MODEL || 'openai/gpt-oss-120b'
    try {
        const { InferenceClient } = await import('@huggingface/inference')
        const hf = new InferenceClient(process.env.HUGGINGFACE_API_KEY)
        console.log(`[AI] Groq unavailable, trying Hugging Face: ${model}`)
        const completion = await hf.chatCompletion({
            model,
            messages: options.messages as never,
            temperature: options.temperature,
            max_tokens: options.maxTokens,
        })
        const content = stripThinking(completion.choices[0]?.message?.content)
        return content ? { content, model } : null
    } catch (err) {
        console.warn(`[AI] Hugging Face fallback failed: ${err instanceof Error ? err.message : String(err)}`)
        return null
    }
}

/** Runs a chat completion across every available provider; returns null when all of them fail. */
export async function chatWithFallback(options: ChatOptions): Promise<ChatResult | null> {
    if (!process.env.GROQ_API_KEY) return chatWithHuggingFace(options)

    const groq = new OpenAI({ apiKey: process.env.GROQ_API_KEY, baseURL: 'https://api.groq.com/openai/v1' })
    const pool = options.models ?? GROQ_MODELS
    const order =
        options.preferredModel && pool.includes(options.preferredModel)
            ? [options.preferredModel, ...pool.filter(m => m !== options.preferredModel)]
            : pool

    for (const model of order) {
        try {
            console.log(`[AI] Trying model: ${model}`)
            const completion = await groq.chat.completions.create({
                model,
                messages: options.messages as never,
                temperature: options.temperature,
                max_tokens: options.maxTokens,
                // Only the gpt-oss reasoning models accept this parameter
                ...(model.startsWith('openai/gpt-oss') ? { reasoning_effort: 'low' as const } : {}),
            })
            // Reasoning models can return empty content; treat as failure so the next model runs
            const content = stripThinking(completion.choices[0]?.message?.content)
            if (!content) throw new Error(`empty content (finish_reason=${completion.choices[0]?.finish_reason})`)
            return { content, model }
        } catch (err) {
            console.warn(
                `[AI] Model ${model} failed: ${err instanceof Error ? err.message : String(err)}. Trying next...`
            )
        }
    }

    return options.models ? null : chatWithHuggingFace(options)
}
