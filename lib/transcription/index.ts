import { InferenceClient } from '@huggingface/inference'
import { getModelForPlan } from '@/lib/ai/generate'
import { fetchYouTubeDescription } from '@/lib/social/youtube'

const hf = new InferenceClient(process.env.HUGGINGFACE_API_KEY)

export interface TranscriptResult {
    transcript: string
    caption: string
    on_screen_text: string[]
    source: 'youtube_description' | 'ai_estimated'
}

/**
 * Retrieves or estimates the transcript for a social media video.
 *
 * YouTube: Uses the video description as the primary transcript source
 *          (YouTube caption files require OAuth; description is the best
 *           publicly-available text representation of the video content).
 *
 * TikTok / Instagram: Uses AI to generate an estimated spoken transcript
 *          based on the caption text, since no public transcript API exists.
 */
export async function transcribeVideo(
    videoId: string,
    platform: string,
    caption: string,
    plan?: string,
    locale?: string
): Promise<TranscriptResult> {
    const hashtags = Array.from(new Set(Array.from((caption.match(/#\w+/g) ?? []))))
    const on_screen_text = hashtags.map(h => h.slice(1))

    // YouTube: Use description if available (often contains timestamps + spoken content)
    if (platform === 'youtube') {
        const description = await fetchYouTubeDescription(videoId)
        if (description && description.length > 100) {
            return {
                transcript: description,
                caption,
                on_screen_text,
                source: 'youtube_description',
            }
        }
    }

    // Fallback: AI-estimated transcript from caption
    const transcript = await aiEstimateTranscript(caption, platform, plan, locale)

    return {
        transcript,
        caption,
        on_screen_text,
        source: 'ai_estimated',
    }
}

async function aiEstimateTranscript(caption: string, platform: string, plan?: string, locale?: string): Promise<string> {
    if (!process.env.HUGGINGFACE_API_KEY) return caption

    const langNote = locale === 'es' ? ' Write in Spanish.' : ' Write in English.'

    try {
        const model = getModelForPlan(plan)
        const completion = await hf.chatCompletion({
            model,
            messages: [
                {
                    role: 'system',
                    content:
                        'You are a content analyst. Based on a social media video caption or title, ' +
                        'reconstruct the likely spoken script in 150–200 words. Write in first person as the creator. ' +
                        `Do not add introductions or explanations — just the script.${langNote}`,
                },
                {
                    role: 'user',
                    content: `Platform: ${platform}\n\nCaption/Title:\n"${caption.slice(0, 400)}"`,
                },
            ],
            temperature: 0.5,
            max_tokens: 400,
        })
        return completion.choices[0]?.message?.content ?? caption
    } catch {
        return caption
    }
}
