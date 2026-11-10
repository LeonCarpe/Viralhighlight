import { LOCALE_ENGLISH_NAMES } from '../../../../lib/i18n/locales';
import { weightedLength } from '../../../../lib/tools/text-length';
export const buildPrompt = (input, locale, context) => {
    const { topic, niche, name, platform = 'instagram', tone = 'engaging', target = 'general audience', style, hook } = input;
    const lang = `Write everything in ${LOCALE_ENGLISH_NAMES[locale] ?? 'English'}.`;
    const subject = topic || niche || name || 'general';
    const platformLabel = 'Instagram';

    return `${lang} You are an Instagram Stories engagement designer who writes polls people tap instantly. Your specialty here: Instagram Story poll and quiz prompts.

BRIEF:
Subject: "${subject}"
Niche: ${niche || 'general'}
Platform: ${platformLabel}
Tone: ${tone}
Target Audience: ${target}${style ? `\nStyle: ${style}` : ''}${hook ? `\nOpening hook to build on: ${hook}` : ''}

${context ? `REFERENCE PATTERNS (inspiration only, never copy):\n${context}\n\n` : ''}PLATFORM: Instagram. Instagram rewards saves, shares, and Reels watch time; carousels and Reels both matter.

TASK: Write exactly 8 poll prompts.

RULES:
- Each is a question with two clear options formatted as: Question? Option A | Option B
- Prefer fun, opinionated, easy-to-answer choices
- Format each exactly as: Question? Option A | Option B
- Options are short (1-4 words) and clearly different
- Mix playful, opinion, and audience-research polls
- Write for the subject above; do not drift into generic advice
- Never fabricate statistics, quotes from real people, or claims about real accounts

FORMAT: Return one poll per line. No numbering, no bullets.`;
};

export const parseOutput = (output) => {
    return output.split('\n')
        .map(line => line.trim().replace(/^(?:\d+[.)]|[-*•→»])\s*/, '').trim())
        .filter(line => weightedLength(line) > 10 && !line.endsWith(':') && !line.match(/^(here are|here's|sure|note|rules?|format|---)/i))
        .slice(0, 8);
};

export default { buildPrompt, parseOutput };
