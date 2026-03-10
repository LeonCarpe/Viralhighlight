export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'instagram', tone = 'professional' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';
    const charLimit = platform === 'tiktok' ? '80' : platform === 'twitter' ? '160' : '150';
    return `${lang} You are a personal branding and conversion optimization expert. Generate 6 high-converting ${platform} bios for a creator in the ${niche || topic || 'general'} niche. Tone: ${tone}.

Each bio must:
- State clearly WHO you help and HOW (value proposition)
- Include a specific achievement or credibility signal
- Have a compelling CTA (follow, link, DM)
- Use emojis strategically to add visual hierarchy
- Be under ${charLimit} characters
- Feel authentic and human

Format: Return each bio as a complete block labeled BIO 1, BIO 2, etc., separated by "---".`;
};

export const parseOutput = (output) => {
    return output.split('---')
        .map(s => s.trim())
        .filter(s => s.length > 20)
        .slice(0, 6);
};

export default { buildPrompt, parseOutput };
