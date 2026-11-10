import { LOCALE_ENGLISH_NAMES } from '../../../../lib/i18n/locales';
export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'tiktok', your_profile_data, competitor_profile_data } = input;
    const lang = `Write everything in ${LOCALE_ENGLISH_NAMES[locale] ?? 'English'}.`;

    return `${lang} You are a competitive intelligence strategist who has conducted competitive analyses for 300+ creators across TikTok, Instagram, and YouTube. You identify exactly how new creators are being outcompeted and what tactical moves close the gap fastest.

COMPETITIVE ANALYSIS REQUEST:
Niche: ${niche || topic || 'general'}
Platform: ${platform.toUpperCase()}

YOUR PROFILE (computed from the real account):
${your_profile_data || 'not available'}

COMPETITOR PROFILE (computed from the real account):
${competitor_profile_data || 'not available'}

REAL DATA RULES:
- Use only the numbers and posts in the data below. Do not invent follower counts, posting frequencies, percentages or quotes.
- If a metric is not in the data, say it is unknown instead of estimating it.

${context ? `LIVE MARKET INTELLIGENCE (viral content data):\n${context}\n\n` : ''}Analyze the competitive landscape for the ${niche || topic || 'general'} niche on ${platform.toUpperCase()}.

Compare a typical new creator vs top established accounts across 8 key dimensions. Then give 5 specific tactical actions to close the gap.

Return your analysis using EXACTLY this format and nothing else:

[ROW]Content Frequency|<what new creators do>|<what top accounts do>[/ROW]
[ROW]Hook Strategy|<what new creators do>|<what top accounts do>[/ROW]
[ROW]Video Format Mix|<what new creators do>|<what top accounts do>[/ROW]
[ROW]Posting Consistency|<what new creators do>|<what top accounts do>[/ROW]
[ROW]Community Engagement|<what new creators do>|<what top accounts do>[/ROW]
[ROW]Trend Adoption Speed|<what new creators do>|<what top accounts do>[/ROW]
[ROW]Niche Positioning|<what new creators do>|<what top accounts do>[/ROW]
[ROW]Content Quality Signal|<what new creators do>|<what top accounts do>[/ROW]
[ACTION]<tactical action title>|<specific step to take and expected result within 30 days>[/ACTION]
[ACTION]<tactical action title>|<specific step to take>[/ACTION]
[ACTION]<tactical action title>|<specific step to take>[/ACTION]
[ACTION]<tactical action title>|<specific step to take>[/ACTION]
[ACTION]<tactical action title>|<specific step to take>[/ACTION]

Rules:
- Fill in the actual analysis for each row based on the ${niche || topic || 'general'} niche on ${platform.toUpperCase()}
- Keep each cell concise (under 10 words) but specific
- Do not use the pipe character "|" within the text of any field
- Return ONLY the tagged lines above — no intro, no extra text`;
};

export const parseOutput = (output) => {
    return [output.trim()];
};

export default { buildPrompt, parseOutput };
