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
    if (!process.env.HUGGINGFACE_API_KEY) return buildFallback(caption)

    if (!caption?.trim()) return null

    const perf = `${views.toLocaleString()} views · ${likes.toLocaleString()} likes · ${comments.toLocaleString()} comments`
    const langNote = locale === 'es' ? ' Respond in Spanish.' : ' Respond in English.'

    const prompt = `You are an expert content strategist. Analyze this viral video:

Caption/Script:
"${caption.slice(0, 600)}"

Performance: ${perf}

Break down the content structure and return ONLY valid JSON:
{
  "hook": "the opening line that grabbed attention",
  "structure": ["Hook", "Problem", "Explanation", "Example", "CTA"],
  "viral_elements": ["specific technique 1", "specific technique 2", "specific technique 3"],
  "viral_reasoning": "Why this video got high engagement in 2-3 sentences.",
  "replication_steps": [
    "1. Open with a [hook type] about [topic]",
    "2. Present the problem/tension",
    "3. Deliver the core insight",
    "4. Give a concrete example",
    "5. Close with a strong CTA"
  ]
}

Use the actual content from the script. Return JSON only.`

    try {
        const model = getModelForPlan(plan)
        const completion = await hf.chatCompletion({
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
        if (!match) return buildFallback(caption)

        return JSON.parse(match[0]) as ScriptStructure
    } catch {
        return buildFallback(caption)
    }
}

function buildFallback(caption: string): ScriptStructure {
    const lines = caption.split('\n').filter(Boolean)
    const hook = lines[0]?.slice(0, 100) ?? caption.slice(0, 100)

    const hasQuestion = caption.includes('?')
    const hasList = /\d\.|•|-/.test(caption)
    const hasCtaPattern = /follow|subscribe|comment|link|bio|click|share/i.test(caption)

    const structure: string[] = ['Hook']
    if (hasQuestion) structure.push('Problem')
    if (hasList) structure.push('List / Breakdown')
    structure.push('Explanation')
    if (hasCtaPattern) structure.push('CTA')

    return {
        hook,
        structure,
        viral_elements: [
            hasQuestion ? 'Opens with a question' : 'Bold opening statement',
            hasList ? 'List format for easy consumption' : 'Storytelling narrative',
            hasCtaPattern ? 'Strong call-to-action' : 'Value-first approach',
        ],
        viral_reasoning:
            'High-performing content that combines a compelling hook with clear value delivery and strong engagement mechanics.',
        replication_steps: [
            '1. Start with the same hook pattern to capture attention in the first 3 seconds',
            '2. Establish the core topic or problem immediately',
            '3. Deliver the key insight or value clearly',
            '4. Support with a concrete example or proof',
            '5. End with a specific action for the viewer to take',
        ],
    }
}
