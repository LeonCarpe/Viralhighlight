export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'instagram' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';
    return `${lang} You are a social media growth expert. Provide a detailed ${platform} profile optimization report for a creator in the ${niche || topic || 'general'} niche.

${context ? `VIRAL REFERENCE DATA:\n${context}\n\n` : ''}PROFILE OPTIMIZATION REPORT:

OVERALL SCORE: [X/100]

BIO OPTIMIZATION:
[3 specific, actionable improvements with example rewrites]

CONTENT STRATEGY GAPS:
[3 missing content types that top accounts in this niche use consistently]

POSTING SCHEDULE:
[Specific recommended days and times for ${platform} in this niche]

ENGAGEMENT TACTICS:
[3 specific tactics to boost engagement rate immediately in the ${niche || topic} niche]

GROWTH ACCELERATION:
[3 specific growth strategies working right now for ${platform} in this space]

IMMEDIATE ACTION ITEMS (this week):
1. [Specific action]
2. [Specific action]
3. [Specific action]
4. [Specific action]
5. [Specific action]

Be specific to the ${niche || topic} niche, not generic.`;
};

export const parseOutput = (output) => {
    const sections = output.split(/\n(?=[A-Z][A-Z ]+:)/).filter(s => s.trim().length > 10);
    return sections.length > 1 ? sections.map(s => s.trim()) : [output.trim()];
};

export default { buildPrompt, parseOutput };
