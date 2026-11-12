import { closeTags } from '../../../../lib/tools/tagged-output';
import { LOCALE_ENGLISH_NAMES } from '../../../../lib/i18n/locales';
export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'instagram', profile_data } = input;
    const lang = `Write everything in ${LOCALE_ENGLISH_NAMES[locale] ?? 'English'}.`;

    const platformCriteria = {
        instagram: 'Instagram: Username searchability, bio keyword optimization, pinned posts (top 3 should be best-performing), story highlights narrative, link-in-bio setup, reel cover consistency, grid aesthetic coherence, posting cadence (3-5x/week optimal).',
        tiktok: 'TikTok: Username memorability, profile video effectiveness, bio CTA clarity, pinned videos (first 3 = storefront), posting cadence (3-5x/week), follower-to-following ratio (>1 = authority), sounds and trends used.',
        youtube: 'YouTube: Channel name keyword-richness, channel art and banner quality, About section keyword density, playlist organization, channel trailer for non-subscribers, end cards and cards setup, community posts activity.',
    };

    return `${lang} You are a social media growth strategist who has audited 2,000+ creator profiles. You identify exactly which profile elements are losing followers, which gaps are killing organic reach, and what specific actions produce measurable growth.

PROFILE AUDIT REQUEST:
Niche: ${niche || topic || 'general'}
Platform: ${platform.toUpperCase()}

PROFILE DATA (computed from the real account):
${profile_data || 'not available'}

REAL DATA RULES:
- Use only the numbers and posts in the data below. Do not invent follower counts, posting frequencies, percentages or quotes.
- If a metric is not in the data, say it is unknown instead of estimating it.
${context ? `\nVIRAL REFERENCE DATA:\n${context}\n` : ''}
PLATFORM CRITERIA: ${platformCriteria[platform] || platformCriteria.instagram}

Audit a ${platform} profile in the ${niche || topic || 'general'} niche. Return your analysis using EXACTLY this format and nothing else:

[SCORE]<number 1-100>[/SCORE]
[VERDICT]<2-3 sentence honest assessment of where this profile stands and what is holding it back most>[/VERDICT]
[STRENGTH]<strength title>|<specific explanation of why this works for the ${niche || topic || 'general'} niche on ${platform}>[/STRENGTH]
[STRENGTH]<strength title>|<specific explanation>[/STRENGTH]
[STRENGTH]<strength title>|<specific explanation>[/STRENGTH]
[WEAKNESS]<weakness title>|<exact problem and why it is costing this account growth or conversions>[/WEAKNESS]
[WEAKNESS]<weakness title>|<exact problem>[/WEAKNESS]
[WEAKNESS]<weakness title>|<exact problem>[/WEAKNESS]
[TIP]<action title>|<specific executable action with expected result in 7-30 days>[/TIP]
[TIP]<action title>|<specific executable action>[/TIP]
[TIP]<action title>|<specific executable action>[/TIP]
[TIP]<action title>|<specific executable action>[/TIP]
[TIP]<action title>|<specific executable action>[/TIP]

Rules:
- Score honestly: 40-60 is average, 60-75 is good, 75+ is strong
- STRENGTH and WEAKNESS titles should be 3-5 words max
- Each pipe character separates title from explanation. Do not use pipe characters inside the text itself
- Tips must be specific to ${platform} and the ${niche || topic || 'general'} niche, not generic advice
- Return ONLY the tagged content above. No intro, no section headers, no extra text`;
};

export const parseOutput = (output) => {
    const normalized = closeTags(output, ['SCORE', 'VERDICT', 'STRENGTH', 'WEAKNESS', 'TIP']);
    return normalized ? [normalized] : [output.trim()].filter(Boolean);
};

export default { buildPrompt, parseOutput };
