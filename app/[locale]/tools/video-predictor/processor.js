export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'tiktok' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';
    return `${lang} You are a viral content prediction expert. Analyze the viral potential of content about "${topic || niche}" on ${platform} and provide a complete optimization roadmap.

${context ? `VIRAL REFERENCE DATA:\n${context}\n\n` : ''}VIDEO SUCCESS PREDICTION REPORT:

VIRAL POTENTIAL SCORE: [X/100]

SCORE BREAKDOWN:
- Hook Strength: [X/25] — [brief reason]
- Trend Alignment: [X/25] — [brief reason]
- Engagement Potential: [X/25] — [brief reason]
- Niche Fit: [X/25] — [brief reason]

PREDICTED PERFORMANCE:
- Estimated reach: [range]
- Peak virality window: [timeframe]
- Best posting time: [specific time/day]

SUCCESS FACTORS (what would make this blow up):
1. [Specific factor]
2. [Specific factor]
3. [Specific factor]
4. [Specific factor]
5. [Specific factor]

RISK FACTORS (what could limit reach):
1. [Specific risk]
2. [Specific risk]
3. [Specific risk]

OPTIMIZATION RECOMMENDATIONS (do these before posting):
1. [Specific change]
2. [Specific change]
3. [Specific change]
4. [Specific change]
5. [Specific change]`;
};

export const parseOutput = (output) => {
    const sections = output.split(/\n(?=[A-Z][A-Z ]+[:\n])/).filter(s => s.trim().length > 10);
    return sections.length > 1 ? sections.map(s => s.trim()) : [output.trim()];
};

export default { buildPrompt, parseOutput };
