export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'tiktok', tone = 'engaging', target = 'general audience' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';
    return `${lang} You are a viral social media hook expert with deep knowledge of what stops scrollers. Generate 10 powerful, attention-grabbing hooks for a ${platform} video about "${topic || niche}" in the ${niche || 'general'} niche, targeting ${target}. Tone: ${tone}.

${context ? `VIRAL REFERENCE DATA (use these proven patterns):\n${context}\n\n` : ''}HOOK FRAMEWORKS — use variety across these:
1. Curiosity gap: "The one thing about [topic] nobody tells you..."
2. Contradiction: "Stop doing [common thing]. Do this instead..."
3. Bold claim: "I [achieved result] in [timeframe] using only this..."
4. Negative hook: "Why [common belief] is actually destroying your [outcome]..."
5. POV: "POV: You finally discover [transformation]..."
6. Story open: "I was [problem state] until I found this..."
7. Number hook: "5 [topic] mistakes that are killing your [outcome]..."
8. Question hook: "Why does [surprising thing] happen every time you [action]?"
9. Warning: "Do NOT [common action] until you watch this..."
10. Confession: "I have to be honest about [topic]..."

Generate exactly 10 hooks. Return one hook per line. No numbering, no bullets, no explanations. Just the hooks.`;
};

export const parseOutput = (output) => {
    return output.split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 10 && !line.startsWith('#') && !line.startsWith('HOOK') && !line.startsWith('Note'))
        .map(line => line.replace(/^[\d.\-*•]\s*/, '').trim())
        .filter(line => line.length > 10)
        .slice(0, 10);
};

export default { buildPrompt, parseOutput };
