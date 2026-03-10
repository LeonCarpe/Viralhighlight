export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'tiktok' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';
    return `${lang} You are a content strategy and opportunity detection expert. Identify the biggest content gaps and untapped opportunities in the ${niche || topic || 'general'} niche on ${platform}.

${context ? `VIRAL REFERENCE DATA:\n${context}\n\n` : ''}CONTENT GAP ANALYSIS REPORT:

TOP 5 CONTENT GAPS (what audiences want but aren't getting):
1. [Specific gap — be precise about what's missing]
2. [Specific gap]
3. [Specific gap]
4. [Specific gap]
5. [Specific gap]

BLUE OCEAN OPPORTUNITIES (angles with low competition, high demand):
1. [Specific opportunity with explanation]
2. [Specific opportunity with explanation]
3. [Specific opportunity with explanation]

OVERSATURATED TOPICS TO AVOID:
1. [Overdone topic — explain why to avoid]
2. [Overdone topic]
3. [Overdone topic]
4. [Overdone topic]
5. [Overdone topic]

8 VIDEO IDEAS THAT FILL THE GAPS:
[8 specific video concepts you could execute immediately]

QUICK WIN OPPORTUNITIES (execute this week):
1. [Actionable idea with high potential]
2. [Actionable idea]
3. [Actionable idea]

COMPETITIVE ADVANTAGE POSITIONING:
[How to dominate this niche by owning the content gaps]`;
};

export const parseOutput = (output) => {
    const sections = output.split(/\n(?=[A-Z][A-Z ]+[\s(].*:)/).filter(s => s.trim().length > 10);
    return sections.length > 1 ? sections.map(s => s.trim()) : [output.trim()];
};

export default { buildPrompt, parseOutput };
