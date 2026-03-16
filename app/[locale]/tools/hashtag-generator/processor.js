export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'instagram' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';
    return `${lang} You are a world-class social media strategist specialized in hashtag optimization. 
Generate the most effective hashtag strategy for a ${platform} post about "${topic || niche}" in the ${niche || 'general'} niche.

${context ? `HASHTAG CONTEXT & VIRAL DATA:\n${context}\n\n` : ''}
STRATEGY RULES:
- Mix Volumes: include Mega (1M+), Large (100k-1M), and Niche (1k-100k) hashtags.
- Relevance: every hashtag must be 100% relevant to the specific topic, NO generic #viral #fyp tags unless they are actually the most relevant.
- Community: include tags used by active sub-communities in this niche.

Create 3 strategic hashtag sets:

SET 1 — EXPLOSIVE REACH (10 hashtags):
A mix of high-volume hashtags to get into broad feeds.

SET 2 — LASER TARGETING (10 hashtags):
Highly specific hashtags that target your core audience.

SET 3 — VIRAL CONNECTORS (10 hashtags):
Tags used by creators who are currently trending in this niche.

Format: List EACH hashtag with # on its own line. Label each set clearly. Return all 30 hashtags.`;
};

export const parseOutput = (output) => {
    const lines = output.split('\n').map(l => l.trim()).filter(l => l.length > 1);
    const sets = [];
    let currentSet = [];
    for (const line of lines) {
        if (line.startsWith('SET') || line.includes('REACH') || line.includes('NICHE') || line.includes('COMMUNITY') || line.includes('ENGAGEMENT')) {
            if (currentSet.length > 0) {
                sets.push(currentSet.join(' '));
                currentSet = [];
            }
            currentSet.push(line);
        } else if (line.startsWith('#')) {
            currentSet.push(line);
        }
    }
    if (currentSet.length > 0) sets.push(currentSet.join('\n'));
    return sets.length > 0 ? sets : lines.filter(l => l.startsWith('#'));
};

export default { buildPrompt, parseOutput };
