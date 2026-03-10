export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'instagram' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';
    return `${lang} You are a personal brand naming expert. Generate 15 unique, memorable, and brandable ${platform} username ideas for a creator in the ${niche || topic || 'general'} niche.

Username styles to include (mix all styles):
- [Niche keyword] + [Action]: e.g., GrowWith, BuildWith, LearnFrom
- [Descriptor] + [Niche]: e.g., TheRealEstate, SimpleTech
- Short punchy brand: e.g., CodeFlip, GlowLab, MindShift
- With "the": e.g., thecontentlab, thefitmentor
- With numbers: e.g., Create247, Hustle365
- Underscore format: e.g., the_[niche]_coach
- Verb + noun: e.g., BuildBetter, EarnMore

Requirements for ALL usernames:
- Maximum 20 characters
- No spaces (use underscores if needed)
- Easy to spell and remember
- Relevant to the ${niche || topic} niche
- Available-feeling (not overly generic)

Return exactly 15 usernames, one per line, WITHOUT the @ symbol. No explanations.`;
};

export const parseOutput = (output) => {
    return output.split('\n')
        .map(line => line.trim().replace(/^@/, '').replace(/^[\d.\-*•]\s*/, ''))
        .filter(line => line.length > 2 && line.length <= 25 && !line.includes(' ') && !line.includes(':'))
        .slice(0, 15);
};

export default { buildPrompt, parseOutput };
