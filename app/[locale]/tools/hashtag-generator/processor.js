export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'instagram' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';
    return `${lang} You are a hashtag strategy expert who maximizes content reach. Generate the optimal hashtag strategy for a ${platform} post about "${topic || niche}" in the ${niche || 'general'} niche.

${context ? `VIRAL REFERENCE DATA:\n${context}\n\n` : ''}Create 3 strategic hashtag sets:

SET 1 — BROAD REACH (10 hashtags):
Mix of mega (1M+ posts), large (100k-1M), and medium (10k-100k) hashtags.

SET 2 — NICHE TARGETING (10 hashtags):
Highly specific hashtags that target your exact audience in this niche.

SET 3 — COMMUNITY & ENGAGEMENT (10 hashtags):
Community-building and engagement-focused hashtags.

Format: List each hashtag with # on its own line. Label each set clearly.
Return all 30 hashtags (10 per set).`;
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
