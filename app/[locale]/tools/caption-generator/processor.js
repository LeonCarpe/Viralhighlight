export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'instagram', tone = 'engaging', target = 'general audience' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';
    const charLimit = platform === 'twitter' ? '280 characters' : platform === 'tiktok' ? '150 characters' : '2200 characters';
    return `${lang} You are a world-class social media copywriter specialized in high-engagement ${platform} captions. 
Generate 6 highly-optimized and original captions for a ${platform} post about "${topic || niche}" in the ${niche || 'general'} niche, targeting ${target}. Tone: ${tone}.

${context ? `STRATEGIC REFERENCE DATA (Proven high-performers):\n${context}\n\n` : ''}
CAPTION RULES:
- Start with a SCROLL-STOPPING hook. The first 10 words are the most important.
- Use the "Show, Don't Tell" principle. Instead of "Check this out", use "POV: You find the exact [topic] solution you've been searching for."
- Use white space strategically. Line breaks make long captions readable.
- Tone should be punchy and relatable. 
- Strategic Emojis: use exactly 2-4 emojis that reinforce the message, not as fillers.
- End with a CLEAR Call-To-Value (CTV). Instead of "Like this", use "Save this if you're serious about [niche]" or "Send this to a [niche] friend".

Stay within ${charLimit}. Return exactly 6 captions. Separate each with "---".`;
};

export const parseOutput = (output) => {
    return output.split('---')
        .map(s => s.trim())
        .filter(s => s.length > 20)
        .slice(0, 6);
};

export default { buildPrompt, parseOutput };
