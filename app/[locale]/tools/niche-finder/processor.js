export const buildPrompt = (input, locale, context) => {
    const { topic, niche } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';
    return `${lang} You are a niche strategy expert for social media creators. Analyze "${topic || niche}" and identify 8 high-opportunity micro-niches for a new creator to dominate in 2025.

For each micro-niche use this EXACT format:

NICHE [N]: [Specific Micro-Niche Name]
Audience: [Target audience — who they are, age, interests]
Monetization: [Top 2 fastest ways to monetize]
Growth Potential: [Low / Medium / High / Explosive]
Competition Level: [Low / Medium / High]
Content Formats: [3 formats that perform best here]
Content Pillars: [3 content themes to build around]
First Video Idea: [One specific video concept to start with today]

Return exactly 8 niches separated by blank lines.`;
};

export const parseOutput = (output) => {
    const niches = output.split(/\n\s*\n/).filter(block => block.trim().length > 30);
    return niches.slice(0, 8).map(block => block.trim());
};

export default { buildPrompt, parseOutput };
