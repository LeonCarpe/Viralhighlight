export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'tiktok', tone = 'entertaining', target = 'general audience' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';
    return `${lang} You are a viral content strategist. Generate 8 high-performing video ideas for ${platform} about "${topic || niche}" in the ${niche || 'general'} niche, targeting ${target}. Tone: ${tone}.

${context ? `VIRAL REFERENCE DATA:\n${context}\n\n` : ''}For each idea use this format:
IDEA [N]: [Compelling video title]
Format: [Tutorial/Story/POV/Challenge/Reaction/List/Transformation/Day-in-life]
Hook: [First 3 seconds opening line]
Why it works: [One sentence]

Return exactly 8 ideas using the format above. Each idea separated by a blank line.`;
};

export const parseOutput = (output) => {
    const ideas = output.split(/\n\s*\n/).filter(block => block.trim().length > 20);
    return ideas.slice(0, 8).map(block => block.trim());
};

export default { buildPrompt, parseOutput };
