export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'tiktok' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';
    return `${lang} You are a competitive intelligence expert for social media creators. Analyze the competitive landscape for the ${niche || topic || 'general'} niche on ${platform} and identify how to win.

${context ? `VIRAL REFERENCE DATA:\n${context}\n\n` : ''}COMPETITIVE INTELLIGENCE REPORT:

DOMINANT CONTENT FORMATS IN THIS NICHE:
[3-5 video formats that consistently outperform in the ${niche || topic} space]

CONTENT GAPS & BLUE OCEAN OPPORTUNITIES:
[5 specific angles or topics that audiences want but creators are NOT serving well]

DIFFERENTIATION STRATEGY:
[3 specific, unique angles to stand out from every other creator in this niche]

TOP HOOK STYLES USED BY LEADERS:
[5 hook styles with examples that dominate engagement in this niche]

GROWTH PATTERNS WORKING NOW:
[What growth tactics are generating the most followers in this space right now]

CONTENT STEAL PLAYBOOK (ethically):
[6 proven content angles you should create your original version of — be specific]

YOUR WINNING POSITIONING:
[How to position yourself as THE go-to creator in this niche, step by step]`;
};

export const parseOutput = (output) => {
    const sections = output.split(/\n(?=[A-Z][A-Z ]+:)/).filter(s => s.trim().length > 10);
    return sections.length > 1 ? sections.map(s => s.trim()) : [output.trim()];
};

export default { buildPrompt, parseOutput };
