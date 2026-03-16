export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'tiktok', tone = 'engaging', target = 'general audience' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';
    return `${lang} You are a professional social media scriptwriter specialized in high-retention viral videos. 
Write a complete, high-impact video script for ${platform} about "${topic || niche}" in the ${niche || 'general'} niche, targeting ${target}. Tone: ${tone}.

${context ? `VIRAL DATA & RETENTION ANALYSIS:\n${context}\n\n` : ''}
SCRIPTWRITING RULES:
- The opening line (HOOK) must be a pattern interrupt. Use a bold claim or a common misconception.
- The context must create an "open loop" that forces the viewer to stay until the end.
- Use "Bucket Brigades" (bridge phrases like "And here is the crazy part..." or "But it gets even better...") to maintain tension.
- Write in a natural, spoken-human style. NO academic or robot language.

Use this EXACT script structure:

🎣 HOOK (0-3 sec):
[Grabbing opening line — specific, punchy, high energy]

📖 THE PROBLEM/STAKES (3-10 sec):
[Why the viewer should care + the cost of ignoring this]

💡 THE SOLUTION/VALUE (10-40 sec):
[Actionable, specific steps or insights. Focus on one unique "secret" or "mistake"]

🔥 THE RETENTION BOOST (40-50 sec):
[One final unexpected tip or the "big reveal" promised at the start]

📢 CTA (last 5 sec):
[Specific emotional CTA — e.g., "Hit + if you needed this" or "Send this to a [niche] friend"]

Keep it under 250 words. Write as if you are talking to a friend, not lecturing an audience.`;
};

export const parseOutput = (output) => {
    const sections = output.split(/(?=🎣|📖|💡|🔥|📢)/);
    if (sections.length > 1) {
        return sections.filter(s => s.trim().length > 5).map(s => s.trim());
    }
    return [output.trim()];
};

export default { buildPrompt, parseOutput };
