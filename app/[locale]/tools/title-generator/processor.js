export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'youtube', tone = 'click-worthy' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';
    return `${lang} You are a viral content title expert. Generate 10 irresistible, click-worthy ${platform} titles for content about "${topic || niche}" in the ${niche || 'general'} niche. Style: ${tone}.

${context ? `VIRAL REFERENCE DATA:\n${context}\n\n` : ''}Use these proven TITLE FORMULAS (use variety):
1. Number list: "X [Things/Ways/Reasons] to [Outcome]"
2. How-to transformation: "How I [Result] in [Timeframe]"
3. Curiosity gap: "The [Topic] Secret Nobody Talks About"
4. Controversy: "Why [Common Belief] is Actually [Surprising Truth]"
5. Personal story: "I [Did Thing] for [Duration] — Here is What Happened"
6. Challenge question: "Can You [Achieve X] Without [Common Requirement]?"
7. Ultimate resource: "The Only [Topic] Guide You Will Ever Need"
8. Comparison: "[Option A] vs [Option B]: The Honest Truth"
9. Warning: "Stop [Common Action] (Do This Instead)"
10. Result promise: "I Gained [X Result] by Doing [Specific Thing]"

Generate exactly 10 titles. Return one per line. No numbering or bullets.`;
};

export const parseOutput = (output) => {
    return output.split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 15)
        .map(line => line.replace(/^[\d.\-*•]\s*/, '').trim())
        .filter(line => line.length > 15)
        .slice(0, 10);
};

export default { buildPrompt, parseOutput };
