import { LOCALE_ENGLISH_NAMES } from '../../../../lib/i18n/locales';
import { weightedLength } from '../../../../lib/tools/text-length';
export const buildPrompt = (input, locale, context) => {
    const { topic, niche, name, platform = 'twitter', tone = 'engaging', target = 'general audience', style, hook } = input;
    const lang = `Write everything in ${LOCALE_ENGLISH_NAMES[locale] ?? 'English'}.`;
    const subject = topic || niche || name || 'general';
    const platformLabel = 'X (Twitter)';

    return `${lang} You are a viral hook engineer who has studied thousands of top-performing short-form videos. Your specialty here: X (Twitter) hook generator.

BRIEF:
Subject: "${subject}"
Niche: ${niche || 'general'}
Platform: ${platformLabel}
Tone: ${tone}
Target Audience: ${target}${style ? `\nStyle: ${style}` : ''}${hook ? `\nOpening hook to build on: ${hook}` : ''}

${context ? `REFERENCE PATTERNS (inspiration only, never copy):\n${context}\n\n` : ''}PLATFORM: X (Twitter). X rewards concise, opinionated, reply-worthy text; each post must work within 280 characters.

TASK: Write exactly 12 hooks. Each is 8-18 words, spoken-voice, and opens a curiosity loop.

RULES:
- Native to X (Twitter): X rewards concise, opinionated, reply-worthy text; each post must work within 280 characters
- Every output must be usable on X (Twitter) as written, with no placeholder text
- No two hooks start with the same word or use the same trigger
- Never use "In this video", "Are you ready to", "Have you ever wondered", "Today I will show you"
- Use specific numbers, timeframes, or outcomes where truthful; use [X] placeholders instead of invented statistics
- Write for the subject above; do not drift into generic advice
- Never fabricate statistics, quotes from real people, or claims about real accounts

FORMAT: Return one hook per line. No numbering, no bullets, no labels.`;
};

export const parseOutput = (output) => {
    return output.split('\n')
        .map(line => line.trim().replace(/^(?:\d+[.)]|[-*•→»])\s*/, '').trim())
        .filter(line => weightedLength(line) > 10 && !line.endsWith(':') && !line.match(/^(here are|here's|sure|note|rules?|format|---)/i))
        .slice(0, 12);
};

export default { buildPrompt, parseOutput };
