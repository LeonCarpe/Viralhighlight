export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'instagram', tone = 'fun' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';
    return `${lang} You are a social media emoji strategy expert. Generate creative emoji combinations and caption enhancements for ${platform} content about "${topic || niche}". Tone: ${tone}.

Create the following sections:

CAPTION STARTERS (5 options):
[emoji + short punchy opening phrase — make them scroll-stopping]

REACTION EMOJI SETS (3 themed sets):
[3 different emoji sequences for different emotional reactions to this content]

VISUAL STORY SEQUENCES (4):
[Emoji-only sequences that visually tell a mini-story about ${topic || niche}]

BULLET POINT ALTERNATIVES (8):
[Creative emoji alternatives to standard bullet points for ${platform} posts in this niche]

COMPLETE CAPTION EXAMPLES (3):
[Full captions of 3-5 sentences with strategic emoji placement throughout — show the ideal emoji density]

Return all sections clearly labeled and ready to copy.`;
};

export const parseOutput = (output) => {
    const sections = output.split(/\n(?=[A-Z][A-Z ]+.*:)/).filter(s => s.trim().length > 5);
    return sections.length > 1 ? sections.map(s => s.trim()) : output.split('\n').filter(l => l.trim().length > 3);
};

export default { buildPrompt, parseOutput };
