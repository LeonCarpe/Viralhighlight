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

// ── Hook type writing instructions ────────────────────────────────────────────

const HOOK_TYPE_INSTRUCTIONS: Record<string, string> = {
    question:       'Open with a question that already lives in the audience\'s head — one they\'ve been asking but nobody has answered honestly. The question must feel like it\'s reading their mind, not testing them.',
    contrarian:     'Open with a bold claim that contradicts conventional wisdom. Use "Stop doing X" or "Nobody tells you this about Y" — but immediately follow with evidence that makes the claim credible, not just provocative.',
    list:           'State the number first, then the exact payoff: "7 things I wish someone told me before [specific action]." The number creates a cognitive contract the brain wants to complete — viewers stay to collect all items.',
    story:          'Drop directly into the moment of tension or discovery. NOT "today I want to talk about X" — start in the scene: "I was [specific moment when everything changed] when I realized..." The listener should feel present.',
    transformation: 'Reveal the After-state first, then the Before: state the result they want, then expose the struggle they recognize. The structure inverts expectation and triggers curiosity about the journey.',
    relatable:      'Mirror the audience\'s exact unspoken experience: "POV: You [hyper-specific relatable moment]." The audience must feel seen within the first 5 words. Use present tense for immediacy.',
    bold_statement: 'Open with the most specific, provocative TRUE thing that can be said about this niche. Too safe = ignored. Too wrong = distrusted. The sweet spot is a claim that is surprising AND immediately defensible.',
    data_reveal:    'Lead with a specific surprising number or research finding: "I analyzed [N] accounts and found that [counterintuitive result]." Specificity signals authority; the finding must genuinely surprise.',
    comparison:     'Set up two options the audience is choosing between, and signal that your take will be different from every other comparison they\'ve seen: "Everyone compares X and Y. They all miss the real difference."',
}

// ── Platform retention mechanics ──────────────────────────────────────────────

const PLATFORM_RETENTION: Record<string, string> = {
    instagram: 'Instagram retention: Place the main reveal at 75–80% of the video, not at the very end — viewers need to feel they\'re approaching the payoff. Pattern interrupt every 8–12 seconds with a new claim, visual shift, or question. The final 5 seconds should create a reason to save: "Screenshot this formula" or "The full breakdown is in my bio link."',
    tiktok:    'TikTok retention: The algorithm measures re-watches, not just completion. Engineer a mid-video reveal around the 40–50% mark that reframes everything said before — this creates the "wait, what?" moment that triggers a second watch. Use "But here\'s what nobody tells you..." as a transition marker. End on an open loop or a question that pulls comments.',
    youtube:   'YouTube retention: Start with a cold open — drop into the action before any intro. At 20–30 seconds, explicitly tease the biggest payoff coming later: "By the 2-minute mark you\'ll know exactly why..." Bucket brigade transitions ("And that\'s only the beginning...") prevent drop-off. End with a specific next-step CTA that names the exact next video to watch.',
}

// ── Emotional trigger implementation guide ────────────────────────────────────

const TRIGGER_IMPLEMENTATION: Record<string, string> = {
    curiosity:    'Create an information gap: reveal just enough to make the audience aware of what they don\'t know, but not enough to satisfy. "There\'s a specific reason why X happens — and it\'s not what you think."',
    controversy:  'Take a clear position that a significant portion of the niche disagrees with. Name the opposing view explicitly, then dismantle it with evidence. The script needs a villain (a false belief) and a hero (the truth).',
    relatability: 'Mirror the audience\'s daily internal monologue. Use second-person ("You\'ve probably noticed...") and specific, unglamorous details that prove you understand their actual experience — not just their aspirational state.',
    value:        'Front-load the most immediately useful piece of advice. Give one tactical thing they can implement today. Then layer in the context and reasoning. Respect their time before rewarding their attention.',
    fear:         'Name the specific consequence of NOT acting — make it concrete and real, not hypothetical. "Every [time period] you delay X, you lose [specific measurable thing]." Pair fear with an immediate solution to avoid feeling manipulative.',
    humor:        'Find the absurdity inside a universal struggle in this niche. Self-deprecating > others-mocking. The punchline should arrive just when the audience expects you to be serious.',
    inspiration:  'Show a specific person (including yourself) who came from the audience\'s exact situation and achieved a concrete result. Bridge the distance: "If [specific constraint] was all that was holding me back, it wasn\'t the niche — it was the approach."',
    social_proof: 'Reference quantified social proof (number of people, percentage, notable names) to anchor credibility, then immediately pivot to what that proof means for the individual viewer — not just for the collective.',
    nostalgia:    'Reference a shared past experience or "before times" in the niche that the audience remembers fondly or painfully. Contrast it with the present to create emotional resonance and a sense of movement.',
    fomo:         'Make the audience aware that others are already benefiting from something they don\'t know about yet. Specificity is critical: "While you\'re still doing X, 40k creators have already switched to Y."',
    envy:         'Show a specific concrete result that the viewer wants and hasn\'t achieved yet. Make it feel attainable by attributing the gap to strategy, not talent: "This creator had 200 followers 6 months ago."',
}

// ── Format writing instructions ────────────────────────────────────────────────

const FORMAT_INSTRUCTIONS: Record<string, string> = {
    list:           'Structure as a numbered breakdown. State the count in the hook. Each item must be specific, not generic. Use a bucket brigade transition between items ("But the one that surprised me most...") to prevent drop-off.',
    tutorial:       'Use the BEFORE → PROBLEM → PROCESS → AFTER arc. Show the problem vividly before the solution. The process must have exactly 3–5 steps; more = confused, fewer = underwhelming. End with the viewer\'s expected state after applying it.',
    story:          'Use narrative arc: SITUATION → COMPLICATION → TURNING POINT → RESOLUTION. The complication must be specific and relatable. The turning point should be a single insight or decision, not a montage.',
    reaction:       'Set up the source material or scenario clearly in the first 8 seconds. Your reaction must add new information or a new angle — pure emotional reaction without insight scores low on retention.',
    transformation: 'Open with the final result. Then go back to the starting point. The journey between should have exactly one pivotal moment — the "hinge" that changed everything. Make the hinge feel teachable, not lucky.',
    review:         'Frame the review around one question the audience already has. Structure: question → testing criteria → finding → recommendation → who it\'s for / not for.',
    commentary:     'State your position in the first 5 words. Give 2–3 pieces of evidence. Acknowledge the strongest counterargument, then dismantle it. End with a clear stake in the ground.',
    challenge:      'State the challenge, the rules, and the stakes in the first 10 seconds. Show the attempt including the friction. The outcome should be honest — unexpected results drive more engagement than clean success.',
    education:      'Anchor the lesson to something the viewer already knows. Build to the surprising implication step by step. The "wow moment" should feel earned, not dumped.',
    debate:         'Present both sides fairly in the first half, then reveal which position the data or your experience supports. The audience should feel their intelligence is respected before you land your verdict.',
    comparison:     'Set up both options with equal initial framing, then reveal the non-obvious deciding factor that 90% of people miss. The "real difference" should feel like insider knowledge.',
    behind_scenes:  'Humanize the process. Show the messiness, the iteration, the decision-making. The audience should see something they never imagined happens behind the polished output.',
}

// ── Prompt builder ────────────────────────────────────────────────────────────

function buildPrompt(
    patterns: PatternReport,
    platform: string,
    viralHooks: string[],
    niche?: string
): string {
    const topFormat     = patterns.top_formats[0]?.value ?? 'commentary'
    const topHookType   = patterns.top_hook_types[0]?.value ?? 'bold_statement'
    const altHookType   = patterns.top_hook_types[1]?.value ?? 'question'
    const topTriggers   = patterns.top_emotional_triggers.slice(0, 3).map(t => t.value)
    const structure     = patterns.winning_structure.join(' → ')
    const topics        = patterns.common_topics.slice(0, 6).join(', ')
    const nicheCtx      = niche ? `\nContent niche: ${niche}` : ''
    const avgViralScore = Math.round(patterns.avg_viral_score)
    const avgViews      = patterns.avg_views > 0 ? `~${Math.round(patterns.avg_views / 1000)}K` : 'unknown'

    const hookInstruction   = HOOK_TYPE_INSTRUCTIONS[topHookType] ?? HOOK_TYPE_INSTRUCTIONS['bold_statement']
    const altHookInstr      = HOOK_TYPE_INSTRUCTIONS[altHookType] ?? HOOK_TYPE_INSTRUCTIONS['question']
    const retentionMechanic = PLATFORM_RETENTION[platform.toLowerCase()] ?? PLATFORM_RETENTION['tiktok']
    const fmtInstruction    = FORMAT_INSTRUCTIONS[topFormat] ?? FORMAT_INSTRUCTIONS['commentary']

    const triggerGuides = topTriggers
        .map(t => `  • ${t.toUpperCase()}: ${TRIGGER_IMPLEMENTATION[t] ?? 'Use this emotional driver authentically.'}`)
        .join('\n')

    const hookExamples = viralHooks
        .slice(0, 4)
        .map((h, i) => `  ${i + 1}. "${h}"`)
        .join('\n')

    return `You are an elite viral content strategist with deep expertise on ${platform}. You have reverse-engineered the psychological mechanics behind 100,000+ viral videos and know exactly what makes an audience watch, share, and save.

ACCOUNT PATTERN ANALYSIS (from this account's top-performing viral content):
- Dominant format: "${topFormat}" — used in ${patterns.top_formats[0]?.percentage ?? '?'}% of viral posts
- Primary hook style: "${topHookType}" — appeared in ${patterns.top_hook_types[0]?.count ?? '?'} viral videos
- Secondary hook style: "${altHookType}"
- Top emotional triggers: ${topTriggers.join(', ')}
- Winning content structure: ${structure}
- Recurring topic clusters: ${topics}
- Average viral score of analyzed videos: ${avgViralScore}/100 (avg ${avgViews} views)${nicheCtx}

VIRAL HOOKS FROM THIS ACCOUNT (style reference only — do NOT copy, rephrase, or paraphrase):
${hookExamples}

─────────────────────────────────────────
CRAFT INSTRUCTIONS
─────────────────────────────────────────

PRIMARY HOOK STYLE — use for 2 of the 3 scripts:
"${topHookType}": ${hookInstruction}

SECONDARY HOOK STYLE — use for the 3rd script:
"${altHookType}": ${altHookInstr}

FORMAT INSTRUCTIONS for "${topFormat}":
${fmtInstruction}

PLATFORM RETENTION MECHANICS for ${platform.toUpperCase()}:
${retentionMechanic}

EMOTIONAL TRIGGERS to activate — weave at least 2 per script:
${triggerGuides}

─────────────────────────────────────────
ANTI-GENERIC RULES (violating any of these = rejected output)
─────────────────────────────────────────
1. NEVER open with: "In this video...", "Today I want to...", "Welcome back...", "So I've been thinking...", "Have you ever wondered..."
2. Every hook must contain a SPECIFIC detail (number, timeframe, name, before/after state) — vague hooks are invisible
3. Each script must cover a DIFFERENT topic angle — no two scripts can overlap in subject matter
4. The full_script must sound like it's spoken aloud, not written — conversational, direct, no corporate language
5. Each script must include at least one bucket brigade transition to maintain mid-video retention
6. The "why_it_works" must name the SPECIFIC psychological mechanism, not generic "creates curiosity"
7. Scripts should be 100–150 words when read aloud at natural speaking pace (≈ 45–60 seconds of video)

─────────────────────────────────────────
OUTPUT FORMAT
─────────────────────────────────────────
Return ONLY a valid JSON array — no markdown fences, no explanation text, no trailing commas:
[
  {
    "hook": "The exact opening line (first 2–3 seconds). 10–20 words. Specific. Stops the scroll.",
    "full_script": "The complete spoken script, 100–150 words. Paragraph form. Natural spoken language. Includes the hook as its opening sentence. Contains at least one bucket brigade transition. Ends with a clear engagement CTA (comment, save, or follow with specific reason).",
    "format": "${topFormat}",
    "why_it_works": "One precise sentence naming the psychological mechanism — e.g., 'Creates identity threat by implying the viewer is unknowingly making a costly mistake, making them watch to find out if they are guilty.'"
  }
]`
}

// ── Fallback scripts ──────────────────────────────────────────────────────────

function buildFallbackScripts(patterns: PatternReport, platform: string): GeneratedScript[] {
    const format = (patterns.top_formats[0]?.value ?? 'commentary') as VideoFormat
    const topic  = patterns.common_topics[0] ?? 'content creation'

    return [
        {
            hook: `Nobody talks about this ${topic} mistake — and it's costing you views every single day.`,
            full_script: `Nobody talks about this ${topic} mistake — and it's costing you views every single day.\n\nHere's what almost every creator gets wrong: they focus on producing more content instead of more specific content. Generic reaches nobody. Specific reaches everyone who matters.\n\nBut here's the part most people miss: the creators growing fastest right now aren't posting more. They're posting with more precision — one person, one problem, one moment.\n\nThe shift is simple. Before you film, answer three questions: Who is this video for? What exact problem does it solve today? What will they do differently after watching?\n\nWhen you can answer all three in one sentence, you're ready. If you can't, you're not yet.\n\nSave this if you're planning your next video — you'll want this framework when you're staring at a blank script.`,
            format,
            why_it_works: `Opens with a fear-of-missing-out hook that implies the viewer is unknowingly losing something valuable, creating urgency to identify the mistake.`,
        },
        {
            hook: `I analyzed 50 top ${platform} accounts in ${topic}. Only 3 do this one thing consistently.`,
            full_script: `I analyzed 50 top ${platform} accounts in ${topic}. Only 3 do this one thing consistently.\n\nThe best-performing creators don't post more. They post more specifically. Instead of talking to everyone, they talk to one person with one problem in one specific moment.\n\nAnd here's what surprised me: the accounts with the smallest followings had the highest engagement rates — because their audience felt like the content was made for them personally.\n\nThe formula sounds counterintuitive: the narrower your target, the broader your actual reach.\n\nEvery time you speak to everyone, you reach no one. Every time you speak to one person perfectly, thousands of that person find you.\n\nComment your niche below — I'll tell you exactly how to apply this to your content.`,
            format,
            why_it_works: `Uses authority credibility through social proof (data analysis) to deliver a counterintuitive insight that reframes the viewer's existing strategy, creating cognitive dissonance they want resolved.`,
        },
        {
            hook: `The reason your ${topic} content isn't growing has nothing to do with the algorithm.`,
            full_script: `The reason your ${topic} content isn't growing has nothing to do with the algorithm.\n\nI know that's not what you want to hear. But after working with creators across every follower count, the pattern is always the same: content that doesn't grow doesn't have a distribution problem. It has a hook problem.\n\nNot the kind of hook you're thinking — not a gimmick or a trending sound. A message hook. A reason compelling enough that someone would stop, watch, and then tell someone else.\n\nAnd here's the thing nobody says: you can't fix the algorithm from the outside. But you can fix the first sentence right now.\n\nFix the first sentence. Everything else follows.\n\nFollow for the exact framework I use to write hooks that have driven over a million views in this space.`,
            format,
            why_it_works: `Challenges the audience's existing belief (blaming the algorithm) and redirects responsibility inward — creates identity shift and a strong motivation to adopt the reframe.`,
        },
    ]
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
                    content: 'You are an elite viral content strategist. Return only valid JSON arrays with no markdown formatting, no code fences, and no explanatory text outside the JSON.',
                },
                { role: 'user', content: prompt },
            ],
            temperature: 0.72,
            max_tokens: 1800,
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
                full_script:  String(s.full_script).slice(0, 2000),
                format:       (s.format as VideoFormat) ?? patterns.top_formats[0]?.value ?? 'commentary',
                why_it_works: String(s.why_it_works ?? '').slice(0, 400),
            }))
    } catch (err) {
        console.error('[script-generator] generation failed:', err)
        return buildFallbackScripts(patterns, platform)
    }
}
