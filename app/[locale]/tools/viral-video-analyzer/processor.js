export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'tiktok' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';
    return `${lang} You are a viral video reverse-engineering expert. Deeply analyze why videos about "${topic || niche}" go viral on ${platform} and provide the complete blueprint to replicate it.

${context ? `VIRAL REFERENCE DATA:\n${context}\n\n` : ''}VIRAL VIDEO ANALYSIS REPORT:

HOOK PATTERNS (top 3 working right now):
[Exact hook frameworks used in the most viral videos about this topic, with examples]

CONTENT STRUCTURE (second-by-second breakdown):
[How viral videos in this niche are structured — hook, middle, ending]

PSYCHOLOGICAL TRIGGERS ACTIVATED:
[5 specific emotional/psychological triggers that make people watch, comment, and share]

PLATFORM-SPECIFIC TACTICS:
[3 ${platform}-specific mechanics that boost distribution for this content type]

ENGAGEMENT PATTERNS:
[What specifically gets people to comment, share, save in the ${niche || topic} niche]

REPLICATION BLUEPRINT:
Step 1: [Specific action]
Step 2: [Specific action]
Step 3: [Specific action]
Step 4: [Specific action]
Step 5: [Specific action]

Be specific to ${platform} and the ${niche || topic} niche.`;
};

export const parseOutput = (output) => {
    const sections = output.split(/\n(?=[A-Z][A-Z ]+[:（])/).filter(s => s.trim().length > 10);
    return sections.length > 1 ? sections.map(s => s.trim()) : [output.trim()];
};

export default { buildPrompt, parseOutput };
