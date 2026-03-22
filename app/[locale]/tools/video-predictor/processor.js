export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'tiktok' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';

    const platformBenchmarks = {
        tiktok: 'TikTok benchmarks: Average video gets 500-2,000 views on a 1k-10k account. Viral threshold: 10x-100x follower count (e.g., 50k views on 5k follower account = viral). Hook-driven virality peaks at 24-48 hours. Retention must be >70% for FYP push. Comment rate >0.5% = strong signal. Share rate >0.1% = algorithm boost.',
        instagram: 'Instagram Reels benchmarks: Average Reel gets 200-1,000 views on a 1k account. Viral threshold: reaching non-followers at 5x-10x normal reach. Algorithm favors Reels with >80% watch completion and saves >2% of views. Explore push triggers within 2-6 hours of posting.',
        youtube: 'YouTube benchmarks: New video typically gets 5-15% of subscriber count in first 48h. Viral threshold: significantly outperforming channel average. CTR above 4-5% = high performing thumbnail/title. Average view duration >50% = strong signal. Shorts viral threshold: 10k-100k views regardless of subscriber count.',
    };

    return `${lang} You are a viral content prediction analyst who uses pattern recognition across 100,000+ data points to forecast whether content will succeed or fail before it's posted. You understand algorithm mechanics, audience psychology, and the specific variables that separate a 1,000-view video from a 1,000,000-view video.

PREDICTION REQUEST:
Content Topic/Concept: "${topic || niche}"
Platform: ${platform.toUpperCase()}
Niche: ${niche || 'general'}

${context ? `REFERENCE DATA FROM TOP-PERFORMING CONTENT IN THIS NICHE:\n${context}\n\n` : ''}PREDICTION FRAMEWORK BENCHMARKS:
${platformBenchmarks[platform] || platformBenchmarks.tiktok}

SCORING METHODOLOGY:
Your prediction uses 5 weighted variables:
- HOOK STRENGTH (0-25 pts): Does the concept have a proven hook pattern? Is the opening compelling enough to stop the scroll?
- TREND ALIGNMENT (0-20 pts): How well does this align with what's currently exploding on ${platform.toUpperCase()} in this niche?
- AUDIENCE MATCH (0-20 pts): Does this concept speak directly to a specific, active audience segment with high engagement history?
- ALGORITHM FIT (0-20 pts): Does this content type/format/length get organic push from the ${platform.toUpperCase()} algorithm right now?
- NOVELTY FACTOR (0-15 pts): How fresh is this angle? Is it oversaturated or genuinely differentiated?

Provide the complete prediction report using EXACTLY these section headers:

VIRAL POTENTIAL SCORE: [X/100]

SCORE BREAKDOWN:
Hook Strength: [X/25] — [specific reason based on the content concept]
Trend Alignment: [X/20] — [is this format/topic aligned with what's currently trending?]
Audience Match: [X/20] — [who specifically will resonate with this and why]
Algorithm Fit: [X/20] — [will the ${platform.toUpperCase()} algorithm push this content naturally?]
Novelty Factor: [X/15] — [fresh angle or oversaturated territory?]

PREDICTED PERFORMANCE RANGE:
Best case: [specific view range if everything is optimized]
Realistic case: [what to expect with normal execution]
Worst case: [floor performance if execution is average]
Peak velocity window: [when this content will see its highest view spike]
Best posting time: [specific day and time for maximum initial push]

THE 5 ELEMENTS THAT WILL DETERMINE SUCCESS:
1. [The single most important factor — be specific about this content concept]
2. [Second factor]
3. [Third factor]
4. [Fourth factor]
5. [Fifth factor]

THE 3 RISKS THAT COULD KILL REACH:
1. [Most likely failure mode for this specific content]
2. [Second risk]
3. [Third risk]

PRE-POSTING OPTIMIZATION CHECKLIST:
1. [Specific change to maximize hook strength]
2. [Specific change to improve trend alignment]
3. [Specific change to boost audience resonance]
4. [Specific format or technical optimization for ${platform.toUpperCase()}]
5. [The one change that would increase this score by the most points — the highest-leverage edit]

VERDICT: [One paragraph honest assessment — should this creator post this content as-is, optimize it first, or pivot the angle entirely? Be direct.]`;
};

export const parseOutput = (output) => {
    const sections = output.split(/\n(?=[A-Z][A-Z &()]+[:\n])/).filter(s => s.trim().length > 10);
    return sections.length > 1 ? sections.map(s => s.trim()) : [output.trim()];
};

export default { buildPrompt, parseOutput };
