import { LOCALE_ENGLISH_NAMES } from '../../../../lib/i18n/locales';
export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'instagram' } = input;
    const lang = `Write everything in ${LOCALE_ENGLISH_NAMES[locale] ?? 'English'}.`;

    const platformStrategy = {
        instagram: 'Instagram 2026: Use 3-5 targeted hashtags in caption. Mix mega (1M+), large (100K-1M), medium (10K-100K), and niche (<10K) tags. Relevance beats volume.',
        tiktok: 'TikTok: Use 3-5 hashtags max. Focus on 1 broad category tag, 1-2 specific topic tags, 1 community tag. Skip generic tags like #fyp or #viral.',
        youtube: 'YouTube: Use 3-5 hashtags in description. Focus on search-intent tags with their own content page. Avoid generic tags.',
    };

    return `${lang} You are a hashtag strategy expert who has managed social media for 500+ brands. You know exactly which hashtags drive real discovery for each niche in 2026.

HASHTAG BRIEF:
Topic: "${topic || niche}"
Niche: ${niche || 'general'}
Platform: ${platform.toUpperCase()}

${context ? `VIRAL CONTENT REFERENCE:\n${context}\n\n` : ''}PLATFORM STRATEGY: ${platformStrategy[platform] || platformStrategy.instagram}

Generate 25-30 highly relevant hashtags for this niche and platform.

TIER DEFINITIONS:
- mega: 1M+ posts — maximum reach but high competition
- large: 100K-1M posts — strong reach, moderate competition
- medium: 10K-100K posts — targeted reach, lower competition
- niche: under 10K posts — community-specific, highly engaged

For EACH hashtag, output EXACTLY one line in this format:
#hashtag|tier

Rules:
- Every hashtag must be directly relevant to "${topic || niche}"
- Mix all 4 tiers: at least 4 mega, 8 large, 8 medium, 5 niche
- No generic filler tags (#love #motivation #instagood)
- Output ONLY the hashtag lines — no headers, no sets, no extra text`;
};

export const parseOutput = (output) => {
    return output.split('\n')
        .map(l => l.trim())
        .filter(l => l.startsWith('#') && l.includes('|'));
};

export default { buildPrompt, parseOutput };
