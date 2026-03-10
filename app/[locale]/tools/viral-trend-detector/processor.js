export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'tiktok' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';
    return `${lang} You are a viral content trend analyst with real-time intelligence. Identify the 8 most impactful emerging trends for ${platform} in the ${niche || topic || 'general'} niche right now.

${context ? `VIRAL REFERENCE DATA:\n${context}\n\n` : ''}For each trend use this EXACT format:

TREND [N]: [Trend Name]
Momentum: [Rising Fast / Exploding / Near Peak / Established]
Format: [Specific video format or style]
Hook Style: [The hook pattern dominating this trend]
Why it works: [One specific psychological reason]
Best for: [Type of creator this works for]
Steal this: [One specific video idea to execute immediately]

Return exactly 8 trends. Each trend separated by a blank line.`;
};

export const parseOutput = (output) => {
    const trends = output.split(/\n\s*\n/).filter(block => block.trim().length > 30);
    return trends.slice(0, 8).map(block => block.trim());
};

export default { buildPrompt, parseOutput };
