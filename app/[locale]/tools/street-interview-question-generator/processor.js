import { LOCALE_ENGLISH_NAMES } from '../../../../lib/i18n/locales';
import { weightedLength } from '../../../../lib/tools/text-length';
export const buildPrompt = (input, locale, context) => {
    const { topic, niche, name, platform = 'tiktok', tone = 'engaging', target = 'general audience', style, hook } = input;
    const lang = `Write everything in ${LOCALE_ENGLISH_NAMES[locale] ?? 'English'}.`;
    const subject = topic || niche || name || 'general';
    const platformLabel = platform.toUpperCase();

    return `${lang} You are an audience engagement specialist who designs prompts people actually answer. Your specialty here: street interview questions that get funny, surprising, or revealing answers.

BRIEF:
Subject: "${subject}"
Niche: ${niche || 'general'}
Platform: ${platformLabel}
Tone: ${tone}
Target Audience: ${target}${style ? `\nStyle: ${style}` : ''}${hook ? `\nOpening hook to build on: ${hook}` : ''}

${context ? `REFERENCE PATTERNS (inspiration only, never copy):\n${context}\n\n` : ''}PLATFORM: adapt to the conventions of the platform named in the brief.

TASK: Write exactly 10 engagement questions or prompts.

RULES:
- Short, open-ended, and answerable in 10 seconds by a stranger
- Avoid yes/no questions and anything intrusive or unsafe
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
