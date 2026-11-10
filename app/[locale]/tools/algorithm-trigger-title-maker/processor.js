import { LOCALE_ENGLISH_NAMES } from '../../../../lib/i18n/locales';
import { weightedLength } from '../../../../lib/tools/text-length';
export const buildPrompt = (input, locale, context) => {
    const { topic, niche, name, platform = 'tiktok', tone = 'engaging', target = 'general audience', style, hook } = input;
    const lang = `Write everything in ${LOCALE_ENGLISH_NAMES[locale] ?? 'English'}.`;
    const subject = topic || niche || name || 'general';
    const platformLabel = platform.toUpperCase();

    return `${lang} You are a title strategist who optimizes click-through rate without misleading viewers. Your specialty here: titles engineered to trigger platform algorithm signals (CTR, watch time, comments).

BRIEF:
Subject: "${subject}"
Niche: ${niche || 'general'}
Platform: ${platformLabel}
Tone: ${tone}
Target Audience: ${target}${style ? `\nStyle: ${style}` : ''}${hook ? `\nOpening hook to build on: ${hook}` : ''}

${context ? `REFERENCE PATTERNS (inspiration only, never copy):\n${context}\n\n` : ''}PLATFORM: adapt to the conventions of the platform named in the brief.

TASK: Write exactly 10 titles that each use a different formula (number, curiosity gap, contrast, mistake, challenge, result, question, how-to, secret, story).

RULES:
- Each title should imply a payoff that is only delivered by watching to the end
- Include a mix of curiosity-gap, specific-number, and debate-provoking titles
- Every title must be deliverable by the content it names
- No two titles share the same opening word
- Keep titles under 70 characters
- Write for the subject above; do not drift into generic advice
- Never fabricate statistics, quotes from real people, or claims about real accounts

FORMAT: Return one title per line. No numbering, no bullets, no formula labels.`;
};

export const parseOutput = (output) => {
    return output.split('\n')
        .map(line => line.trim().replace(/^(?:\d+[.)]|[-*•→»])\s*/, '').trim())
        .filter(line => weightedLength(line) > 15 && !line.endsWith(':') && !line.match(/^(here are|here's|sure|note|rules?|format|---)/i))
        .slice(0, 10);
};

export default { buildPrompt, parseOutput };
