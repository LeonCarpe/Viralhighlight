export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'instagram', tone = 'engaging', target = 'general audience' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';
    const charLimit = platform === 'twitter' ? '280 characters' : platform === 'tiktok' ? '150 characters' : '2200 characters';
    return `${lang} You are an expert ${platform} caption writer who understands the algorithm deeply. Generate 6 high-performing captions for a ${platform} post about "${topic || niche}" in the ${niche || 'general'} niche, targeting ${target}. Tone: ${tone}.

${context ? `VIRAL REFERENCE DATA:\n${context}\n\n` : ''}Each caption must:
- Start with a STRONG hook (first line visible before "more" button)
- Use line breaks for readability on mobile
- Include 1-2 relevant emojis used strategically (not excessively)
- End with an engaging question OR clear call to action
- Feel authentic and human, not corporate
- Stay within ${charLimit}

Return exactly 6 captions. Separate each with "---".`;
};

export const parseOutput = (output) => {
    return output.split('---')
        .map(s => s.trim())
        .filter(s => s.length > 20)
        .slice(0, 6);
};

export default { buildPrompt, parseOutput };
