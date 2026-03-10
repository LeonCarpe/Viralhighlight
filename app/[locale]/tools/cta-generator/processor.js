export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'instagram', tone = 'engaging' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';
    return `${lang} You are a social media conversion expert. Generate 10 high-converting, natural-feeling CTAs (calls-to-action) for ${platform} content about "${topic || niche}". Tone: ${tone}.

${context ? `VIRAL REFERENCE DATA:\n${context}\n\n` : ''}Generate 2 CTAs of each type:

COMMENT CTAs (2): Ask the audience to comment something specific and easy to respond to.
SAVE CTAs (2): Give a compelling reason to save this content for later.
SHARE CTAs (2): Motivate sharing by explaining the value it gives others.
FOLLOW CTAs (2): Give a specific, value-focused reason to follow.
LINK-IN-BIO CTAs (2): Drive traffic to the bio link with urgency or curiosity.

Each CTA should:
- Feel natural and human (not corporate or pushy)
- Create specific value or urgency
- Be conversational
- Be under 2 sentences

Return each CTA on its own line with its type label at the start (e.g., "COMMENT: ...").`;
};

export const parseOutput = (output) => {
    return output.split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 15)
        .slice(0, 10);
};

export default { buildPrompt, parseOutput };
