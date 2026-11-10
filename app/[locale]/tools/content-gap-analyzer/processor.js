import { LOCALE_ENGLISH_NAMES } from '../../../../lib/i18n/locales';
export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'tiktok' } = input;
    const lang = `Write everything in ${LOCALE_ENGLISH_NAMES[locale] ?? 'English'}.`;

    return `${lang} You are a content gap intelligence analyst who identifies the growth opportunities that turn unknown creators into category leaders. You see what most creators miss: the specific topics and angles that audiences are hungry for but nobody is serving well.

CONTENT GAP ANALYSIS REQUEST:
Niche: ${niche || topic || 'general'}
Platform: ${platform.toUpperCase()}

${context ? `LIVE CONTENT MARKET DATA:\n${context}\n\n` : ''}GAP DETECTION METHODS:
1. Comment sentiment mining: what audiences ask for that creators never address
2. Search autocomplete patterns: searches with low content supply
3. Cross-niche migration: formats working in adjacent niches not yet used here
4. Difficulty ceiling: topics big creators oversimplify or skip entirely

Identify 8 specific content gaps in the ${niche || topic || 'general'} niche on ${platform.toUpperCase()}.

Return your analysis using EXACTLY this format and nothing else:

[GAP]<specific opportunity title>|<why this gap exists and why filling it drives growth>|<traffic potential>|<engagement potential>[/GAP]

Repeat 8 times, one per line.

Rules:
- Title should be a specific angle or topic (5-10 words), not a generic category
- Reason should be 1-2 sentences explaining the unmet audience demand and opportunity
- Traffic potential: use only "high" or "medium"
- Engagement potential: use only "high" or "medium"
- Do not use the pipe character "|" within the title or reason fields
- Return ONLY the 8 [GAP] lines — no intro, no headers, no extra text`;
};

export const parseOutput = (output) => {
    return [output.trim()];
};

export default { buildPrompt, parseOutput };
