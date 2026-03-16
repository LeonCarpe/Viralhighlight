export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'tiktok', tone = 'entertaining', target = 'general audience' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';
    return `${lang} You are a world-class viral content strategist. 
Generate 8 highly-specific and original video ideas for ${platform} about "${topic || niche}" in the ${niche || 'general'} niche, targeting ${target}. Tone: ${tone}.

${context ? `STRATEGIC CONTEXT & TRENDS:\n${context}\n\n` : ''}
STRATEGY RULES:
- Be extremely specific. Don't say "A video about healthy eating". Say "Why most [niche] enthusiasts are actually poisoning their bodies with [specific ingredient]".
- Use proven viral formats: "The Truth About X", "I tried X for 30 days", "Mistakes to avoid", "POV".
- Every idea MUST have a compelling hook that creates a curiosity gap.

For each idea use this format:
IDEA [N]: [High-impact video title]
Format: [Viral format name]
Hook: [The exact first sentence of the video — must be a pattern interrupt]
Strategic Angle: [Why this will go viral — e.g., controversial, high utility, relatable]

Return exactly 8 ideas. Separated by a blank line.`;
};

export const parseOutput = (output) => {
    const ideas = output.split(/\n\s*\n/).filter(block => block.trim().length > 20);
    return ideas.slice(0, 8).map(block => block.trim());
};

export default { buildPrompt, parseOutput };
