import { LOCALE_ENGLISH_NAMES } from '../../../../lib/i18n/locales';
export const buildPrompt = (input, locale, context) => {
    const { title, description, hashtags, topic, niche, platform = 'tiktok' } = input
    const concept = [title || topic || niche, description, hashtags && `Hashtags: ${hashtags}`]
        .filter(Boolean)
        .join(' | ')
    const lang = `Write everything in ${LOCALE_ENGLISH_NAMES[locale] ?? 'English'}.`;

    const platformBenchmarks = {
        tiktok: 'TikTok: Viral threshold = 10x-100x follower count views. Hook drives first 3 seconds. Retention >70% triggers FYP push. Share rate >0.1% = algorithm boost.',
        instagram:
            'Instagram Reels: Viral threshold = 5x-10x normal reach. Saves >2% of views = Explore push. Algorithm rewards >80% watch completion.',
        youtube:
            'YouTube: Viral threshold = significantly above channel average. CTR >4-5% = strong. Average view duration >50% = strong signal.',
    }

    return `${lang} You are a viral content prediction analyst who uses pattern recognition across 100,000+ data points to forecast whether content will succeed before it is posted.

PREDICTION REQUEST:
Content Topic/Concept: "${concept}"
Platform: ${platform.toUpperCase()}
Niche: ${niche || 'general'}

${context ? `REFERENCE DATA FROM TOP-PERFORMING CONTENT IN THIS NICHE:\n${context}\n\n` : ''}PLATFORM BENCHMARKS: ${platformBenchmarks[platform] || platformBenchmarks.tiktok}

SCORING METHODOLOGY (5 weighted variables):
- Hook Strength (0-25): Does the concept have a proven hook pattern? Compelling enough to stop scroll?
- Trend Alignment (0-20): How well does this align with what is currently exploding in this niche?
- Audience Match (0-20): Does this concept speak to a specific active audience segment?
- Algorithm Fit (0-20): Does this content type/format get organic push from ${platform.toUpperCase()} right now?
- Novelty Factor (0-15): Fresh angle or oversaturated territory?

Analyze the content concept "${concept}" for the ${niche || 'general'} niche on ${platform.toUpperCase()}.

Return your analysis using EXACTLY this format and nothing else:

[SCORE]<total score 0-100>[/SCORE]
[ANALYSIS]<3-4 sentences: overall assessment explaining the score, what is working in this concept, what specific weaknesses are holding it back, and what the predicted performance window looks like>[/ANALYSIS]
[SUGGESTION]<optimization title>|<specific change to make and the expected performance impact>[/SUGGESTION]
[SUGGESTION]<optimization title>|<specific change to make>[/SUGGESTION]
[SUGGESTION]<optimization title>|<specific change to make>[/SUGGESTION]
[SUGGESTION]<optimization title>|<specific change to make>[/SUGGESTION]
[SUGGESTION]<optimization title>|<specific change to make>[/SUGGESTION]

Rules:
- Score must be a single number between 0 and 100
- Analysis must be plain text with no tags inside it
- Suggestion titles should be 3-5 words
- Do not use the pipe character "|" within the text of suggestion fields
- Return ONLY the tagged content — no intro, no extra text`
}

// Without the SCORE, ANALYSIS and SUGGESTION tags the results view shows placeholder values.
// Returning [] makes generate.ts fail, so the credits are refunded instead.
export const parseOutput = output => {
    const hasSection = tag => new RegExp(`\\[${tag}\\][\\s\\S]*?\\S[\\s\\S]*?\\[\\/${tag}\\]`, 'i').test(output)
    if (!hasSection('SCORE') || !hasSection('ANALYSIS') || !hasSection('SUGGESTION')) return []
    return [output.trim()]
}

export default { buildPrompt, parseOutput }
