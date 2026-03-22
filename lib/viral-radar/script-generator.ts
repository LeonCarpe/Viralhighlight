/**
 * AI-powered script generator.
 *
 * Generates 3–5 original scripts inspired by viral patterns — not copies of source content.
 * Uses a single HuggingFace call with the pattern report as context.
 */

import { InferenceClient } from '@huggingface/inference'
import { getModelForPlan } from '@/lib/ai/generate'
import type { PatternReport } from './pattern-detector'
import type { VideoFormat } from './content-analyzer'

const hf = new InferenceClient(process.env.HUGGINGFACE_API_KEY)

// ── Types ─────────────────────────────────────────────────────────────────────

export interface GeneratedScript {
    hook: string
    full_script: string
    format: VideoFormat
    why_it_works: string
}

// ── Prompt builder ────────────────────────────────────────────────────────────

function buildPrompt(
    patterns: PatternReport,
    platform: string,
    viralHooks: string[],
    niche?: string
): string {
    const topFormat   = patterns.top_formats[0]?.value ?? 'commentary'
    const topHookType = patterns.top_hook_types[0]?.value ?? 'bold_statement'
    const topTriggers = patterns.top_emotional_triggers.slice(0, 2).map(t => t.value).join(', ')
    const structure   = patterns.winning_structure.join(' → ')
    const topics      = patterns.common_topics.slice(0, 5).join(', ')
    const nicheCtx    = niche ? `\nCreator's niche: ${niche}` : ''

    const hookExamples = viralHooks
        .slice(0, 3)
        .map((h, i) => `  ${i + 1}. "${h}"`)
        .join('\n')

    return `You are an expert viral content strategist for ${platform}.

Based on pattern analysis of this account's top viral content:
- Dominant format: "${topFormat}"
- Hook pattern: "${topHookType}"
- Key emotional triggers: ${topTriggers}
- Winning structure: ${structure}
- Core topics: ${topics}${nicheCtx}

Viral hooks from this account (for style reference only — do NOT copy):
${hookExamples}

Generate 3 original video scripts that follow these patterns but with fresh angles.

Rules:
- Never copy or paraphrase the example hooks above
- Each script must use a different topic angle
- Keep each script under 60 seconds when spoken (≈150 words)
- Match the "${topFormat}" format and "${topHookType}" hook style
- Incorporate at least one emotional trigger per script

Return ONLY a valid JSON array — no markdown, no explanation:
[
  {
    "hook": "Opening line (first 3 seconds)",
    "full_script": "Complete script, paragraph form, 100–150 words",
    "format": "${topFormat}",
    "why_it_works": "One sentence explaining the psychological mechanism"
  }
]`
}

// ── Fallback scripts ──────────────────────────────────────────────────────────

function buildFallbackScripts(patterns: PatternReport, platform: string): GeneratedScript[] {
    const format = (patterns.top_formats[0]?.value ?? 'commentary') as VideoFormat
    const trigger = patterns.top_emotional_triggers[0]?.value ?? 'value'
    const topic = patterns.common_topics[0] ?? 'content creation'

    const templates: GeneratedScript[] = [
        {
            hook: `Nobody talks about this ${topic} mistake — but it's costing you views.`,
            full_script: `Nobody talks about this ${topic} mistake — but it's costing you views.\n\nHere's what most people get wrong: they focus on the result instead of the process. When you shift your approach and start documenting the journey, something changes. Your audience connects because they see themselves in the story, not just the highlight reel.\n\nTry this for your next 3 posts. Show the before, during, and after. You'll see the difference in comments alone.\n\nFollow for more patterns like this.`,
            format,
            why_it_works: `Opens with a "fear of missing out" hook then delivers immediate actionable value.`,
        },
        {
            hook: `I analyzed 50 top ${platform} accounts in ${topic} — here's the pattern nobody copies.`,
            full_script: `I analyzed 50 top ${platform} accounts in ${topic} — here's the pattern nobody copies.\n\nThe best creators don't make more content. They make more specific content. Instead of speaking to everyone, they speak to one person with one problem in one moment.\n\nTheir hooks name the problem. Their scripts give one answer. Their CTAs ask for one action.\n\nThe more specific you get, the broader your reach. Sounds backwards. It works.\n\nSave this if you're planning your next video.`,
            format,
            why_it_works: `Uses social proof (50 accounts analyzed) and delivers a counterintuitive insight that sparks curiosity.`,
        },
        {
            hook: `The "${trigger}" formula that made these ${topic} videos go viral.`,
            full_script: `The "${trigger}" formula that made these ${topic} videos go viral.\n\nStep 1: Start with the ending. Tell them what they'll get in the first 5 words.\nStep 2: Build tension with "but here's the thing..."\nStep 3: Deliver the insight in one clear sentence.\nStep 4: Give one example they can picture immediately.\nStep 5: Close by asking a question — comments are the algorithm's signal.\n\nThis structure works because it respects attention. It earns every second.\n\nTry it on your next post and let me know how it performs.`,
            format,
            why_it_works: `List format provides instant value while the step-by-step structure makes it easy to act on immediately.`,
        },
    ]

    return templates
}

// ── Public API ────────────────────────────────────────────────────────────────

export async function generateScripts(
    patterns: PatternReport,
    platform: string,
    viralHooks: string[],
    niche?: string,
    plan?: string
): Promise<GeneratedScript[]> {
    if (!process.env.HUGGINGFACE_API_KEY) {
        return buildFallbackScripts(patterns, platform)
    }

    const prompt = buildPrompt(patterns, platform, viralHooks, niche)

    try {
        const model = getModelForPlan(plan)
        const completion = await hf.chatCompletion({
            model,
            messages: [
                {
                    role: 'system',
                    content: 'You are an expert viral content strategist. Return only valid JSON arrays. No markdown, no explanation.',
                },
                { role: 'user', content: prompt },
            ],
            temperature: 0.75,
            max_tokens: 1200,
        })

        const raw = completion.choices[0]?.message?.content ?? ''

        // Extract JSON array from response
        const match = raw.match(/\[[\s\S]*\]/)
        if (!match) {
            console.warn('[script-generator] no JSON array in response, using fallback')
            return buildFallbackScripts(patterns, platform)
        }

        const scripts = JSON.parse(match[0]) as GeneratedScript[]

        if (!Array.isArray(scripts) || !scripts.length) {
            return buildFallbackScripts(patterns, platform)
        }

        // Validate and sanitize each script
        return scripts
            .filter(s => s.hook && s.full_script)
            .slice(0, 5)
            .map(s => ({
                hook:         String(s.hook).slice(0, 200),
                full_script:  String(s.full_script).slice(0, 1500),
                format:       (s.format as VideoFormat) ?? patterns.top_formats[0]?.value ?? 'commentary',
                why_it_works: String(s.why_it_works ?? '').slice(0, 300),
            }))
    } catch (err) {
        console.error('[script-generator] generation failed:', err)
        return buildFallbackScripts(patterns, platform)
    }
}
