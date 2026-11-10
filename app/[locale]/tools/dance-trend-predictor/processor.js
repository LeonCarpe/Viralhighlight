import { LOCALE_ENGLISH_NAMES } from '../../../../lib/i18n/locales';
import { weightedLength } from '../../../../lib/tools/text-length';
export const buildPrompt = (input, locale, context) => {
    const { topic, niche, name, platform = 'tiktok', tone = 'engaging', target = 'general audience', style, hook } = input;
    const lang = `Write everything in ${LOCALE_ENGLISH_NAMES[locale] ?? 'English'}.`;
    const subject = topic || niche || name || 'general';
    const platformLabel = 'TikTok';

    return `${lang} You are a content strategist who designs filmable, high-retention video concepts. Your specialty here: predicted upcoming TikTok dance and sound trends and how to ride them early.

BRIEF:
Subject: "${subject}"
Niche: ${niche || 'general'}
Platform: ${platformLabel}
Tone: ${tone}
Target Audience: ${target}${style ? `\nStyle: ${style}` : ''}${hook ? `\nOpening hook to build on: ${hook}` : ''}

${context ? `REFERENCE PATTERNS (inspiration only, never copy):\n${context}\n\n` : ''}PLATFORM: TikTok. TikTok rewards native, unpolished, fast-paced content; the first 1.5 seconds decide retention.

TASK: Generate exactly 6 distinct concepts. Use this exact format for each:
TITLE: <specific, scroll-stopping title>
HOOK: <the exact opening line, 8-15 words>
PLAN: <2-3 sentences covering what to film, the payoff, and the closing beat>

RULES:
- For each prediction name the movement style or sound type, why it is rising, and how a creator can put a twist on it
- Do not invent specific viral numbers; label timing as estimates
- Each idea must be doable by one person with a phone
- No two ideas share the same format or opening angle
- Specific beats generic: name the situation, the person, and the payoff
- Write for the subject above; do not drift into generic advice
- Never fabricate statistics, quotes from real people, or claims about real accounts

FORMAT: Separate concepts with a line containing only ---. No numbering.`;
};

export const parseOutput = (output) => {
    const stripLabel = (s) => s.replace(/^(?:\*\*)?(?:BIO|CAPTION|OPTION|IDEA)\s*\d+[:.)]?(?:\*\*)?\s*/i, '').trim();
    let blocks = output.split(/\n\s*-{3,}\s*\n/);
    if (weightedLength(blocks) < 2) blocks = output.split(/\n\s*\n/);
    return blocks
        .map(block => stripLabel(block.trim()))
        .filter(block => weightedLength(block) > 30)
        .slice(0, 6);
};

export default { buildPrompt, parseOutput };
