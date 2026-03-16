export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'tiktok', tone = 'engaging', target = 'general audience' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';
    return `${lang} You are a viral social media hook expert. Your goal is to stop the scroller in less than 2 seconds. 
Generate 10 powerful, high-retention hooks for a ${platform} video about "${topic || niche}" in the ${niche || 'general'} niche, targeting ${target}. Tone: ${tone}.

${context ? `VIRAL PSYCHOLOGY & REFERENCE DATA (Analysed from top performers):\n${context}\n\n` : ''}
STRICT GUIDELINES:
- NO generic advice. 
- NO "ChatGPT-isms" (e.g., "Are you ready to...", "In this video...", "Unlock the secret").
- Be specific: if the topic is money, use exact amounts. If it's fitness, use exact days or reps.
- Use variety: don't start all hooks with the same word.

HOOK FRAMEWORKS TO USE (Mix and Match):
1. THE ANCHOR-STRIKE: Start with a specific result + timeframe. "I made $4,320 in 11 days using this 1 odd tool."
2. THE PATTERN INTERRUPT: Challenge a core belief. "Stop drinking water immediately after a workout. Here's why."
3. THE NEGATIVE HOOK: Identify a silent killer. "The 1 specific habit that is destroying your productivity (and you don't even know you're doing it)."
4. THE TRANSFORMATION: Before/After logic. "From 0 to 10k followers in 3 weeks with NO ads. Here is the process."
5. THE CURIOSITY GAP: Start with a high-stakes question. "Why does [Topic] always fail when you [Action]?"
6. THE POV: Relatability focused. "POV: You finally stopped [Bad Habit] and this happened."
7. THE AUTHORITY: "I've analyzed 100+ [Topic] and I found 1 thing they all have in common."

Generate exactly 10 hooks. Return one hook per line. No numbering, no bullets, no punctuation at the end. Just the text of the hooks.`;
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
