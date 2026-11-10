import { LOCALE_ENGLISH_NAMES } from '../../../../lib/i18n/locales';
import { weightedLength } from '../../../../lib/tools/text-length';
export const buildPrompt = (input, locale, context) => {
    const { topic, niche, name, platform = 'twitter', tone = 'engaging', target = 'general audience', style, hook } = input;
    const lang = `Write everything in ${LOCALE_ENGLISH_NAMES[locale] ?? 'English'}.`;
    const subject = topic || niche || name || 'general';
    const platformLabel = 'X (Twitter)';

    return `${lang} You are an audience engagement specialist who designs prompts people actually answer. Your specialty here: X (Twitter) questions for engagement.

BRIEF:
Subject: "${subject}"
Niche: ${niche || 'general'}
Platform: ${platformLabel}
Tone: ${tone}
Target Audience: ${target}${style ? `\nStyle: ${style}` : ''}${hook ? `\nOpening hook to build on: ${hook}` : ''}

${context ? `REFERENCE PATTERNS (inspiration only, never copy):\n${context}\n\n` : ''}PLATFORM: X (Twitter). X rewards concise, opinionated, reply-worthy text; each post must work within 280 characters.

TASK: Write exactly 10 engagement questions or prompts.

RULES:
- Native to X (Twitter): X rewards concise, opinionated, reply-worthy text; each post must work within 280 characters
- Every output must be usable on X (Twitter) as written, with no placeholder text
- Each must be answerable in one line without effort
- Mix choose-a-side, personal-experience, hot-take, and fill-in-the-blank formats
- No yes/no questions; no question that needs research to answer
- Write for the subject above; do not drift into generic advice
- Never fabricate statistics, quotes from real people, or claims about real accounts

FORMAT: Return one question per line. No numbering, no bullets, no labels.`;
};

export const parseOutput = (output) => {
    return output.split('\n')
        .map(line => line.trim().replace(/^(?:\d+[.)]|[-*•→»])\s*/, '').trim())
        .filter(line => weightedLength(line) > 10 && !line.endsWith(':') && !line.match(/^(here are|here's|sure|note|rules?|format|---)/i))
        .slice(0, 10);
};

export default { buildPrompt, parseOutput };
