export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'instagram' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';

    const platformHashtagStrategy = {
        instagram: 'Instagram: Use 3-5 highly targeted hashtags in the caption (not 30). The 2023 algorithm shift rewards relevance over volume. Mix: 1-2 mega tags (1M+) for reach, 2-3 mid-size tags (50k-500k) for targeting, 1-2 niche community tags (5k-50k) for conversion. NEVER use #viral #follow #like — these are engagement bait flags.',
        tiktok: 'TikTok: Use 3-5 hashtags max. #FYP and #ForYou are myths — they do NOT boost distribution. Instead use: 1 broad category tag (e.g., #fitness), 1-2 specific topic tags (e.g., #weightlosstips), 1 trending sound/challenge tag if relevant. TikTok algorithm reads caption text AND visual content — hashtags are secondary.',
        youtube: 'YouTube: Use 3-5 hashtags in description or title (title hashtag shows as clickable link). Focus on search-intent tags that match what your target viewer types. Use YouTube-specific tags that have their own content page (check by searching). Avoid generic tags — they waste the hashtag slots.',
    };

    return `${lang} You are a world-class hashtag strategy expert who has managed social media for 500+ brands and creators, with deep knowledge of how each platform's algorithm actually treats hashtags in 2026. You understand that hashtag strategy has fundamentally changed — relevance and community beat volume every time.

HASHTAG BRIEF:
Topic: "${topic || niche}"
Niche: ${niche || 'general'}
Platform: ${platform.toUpperCase()}

${context ? `VIRAL CONTENT REFERENCE (use for hashtag context):\n${context}\n\n` : ''}PLATFORM-SPECIFIC STRATEGY:
${platformHashtagStrategy[platform] || platformHashtagStrategy.instagram}

QUALITY RULES:
- Every hashtag must be DIRECTLY relevant to the specific topic — no #motivation #love #instagood padding
- Include community-specific tags that active practitioners actually follow (not just casual viewers)
- Avoid banned or shadowbanned tags (anything that spikes engagement artifically)
- Each hashtag must serve a specific strategic purpose

Create 3 strategic hashtag sets — label each set clearly, list hashtags one per line with #:

SET 1 — MAXIMUM REACH (10 hashtags):
[High-volume tags (100k-5M) that put your content in front of the broadest relevant audience. These are your discovery tags — people who don't know your account yet. Include 2-3 category-defining tags and 7-8 broad topic tags.]

SET 2 — PRECISION TARGETING (10 hashtags):
[Mid-volume tags (5k-100k) that reach your exact core audience. These people are actively interested in this specific topic. Include sub-niche tags, technique-specific tags, and audience identity tags.]

SET 3 — COMMUNITY CONNECTORS (10 hashtags):
[Tags used by the active creator and enthusiast community in this niche. These build relationships with creators and highly engaged followers who comment, save, and share. Include creator-specific tags, event tags, and community challenge tags.]

After the 3 sets, add:
READY-TO-USE CAPTION SETS:
Set A (for Instagram): [Best 5 hashtags from all 3 sets combined — the ideal Instagram 2026 formula]
Set B (for TikTok): [Best 3-4 hashtags for TikTok — include 1 broad, 1 specific, 1 community]`;
};

export const parseOutput = (output) => {
    const lines = output.split('\n').map(l => l.trim()).filter(l => l.length > 1);
    const sets = [];
    let currentSet = [];
    for (const line of lines) {
        if (line.match(/^SET \d|READY-TO-USE|SET [AB]/i)) {
            if (currentSet.length > 0) {
                sets.push(currentSet.join('\n'));
                currentSet = [];
            }
            currentSet.push(line);
        } else if (line.startsWith('#')) {
            currentSet.push(line);
        } else if (currentSet.length > 0 && !line.startsWith('SET') && line.length < 100) {
            currentSet.push(line);
        }
    }
    if (currentSet.length > 0) sets.push(currentSet.join('\n'));
    return sets.length > 0 ? sets : lines.filter(l => l.startsWith('#'));
};

export default { buildPrompt, parseOutput };
