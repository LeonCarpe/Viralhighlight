export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'tiktok', tone = 'engaging', target = 'general audience' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';
    return `${lang} You are a professional viral video scriptwriter. Write a complete, ready-to-film video script for ${platform} about "${topic || niche}" in the ${niche || 'general'} niche, targeting ${target}. Tone: ${tone}.

${context ? `VIRAL REFERENCE DATA:\n${context}\n\n` : ''}Use this EXACT script structure with these labels:

🎣 HOOK (0-3 sec):
[Grabbing opening line — must stop the scroll instantly]

📖 CONTEXT (3-8 sec):
[Quick relatable setup that makes viewer feel seen]

💡 VALUE / MAIN CONTENT (8-45 sec):
[Core content broken into 3-5 punchy points. Each point on its own line starting with a number or bullet]

🔥 CLIMAX (45-55 sec):
[Most surprising reveal, transformation moment, or biggest insight]

📢 CTA (last 5 sec):
[Specific call to action — follow, comment, save, or visit link]

Keep it punchy, conversational, and under 300 words total. Write it as if you are speaking directly to camera.`;
};

export const parseOutput = (output) => {
    const sections = output.split(/(?=🎣|📖|💡|🔥|📢)/);
    if (sections.length > 1) {
        return sections.filter(s => s.trim().length > 5).map(s => s.trim());
    }
    return [output.trim()];
};

export default { buildPrompt, parseOutput };
