import { LOCALE_ENGLISH_NAMES } from '../../../../lib/i18n/locales';
import { weightedLength } from '../../../../lib/tools/text-length';
export const buildPrompt = (input, locale, context) => {
    const { topic, niche, name, platform = 'tiktok', tone = 'engaging', target = 'general audience', style, hook } = input;
    const lang = `Write everything in ${LOCALE_ENGLISH_NAMES[locale] ?? 'English'}.`;
    const subject = topic || niche || name || 'general';
    const platformLabel = platform.toUpperCase();

    return `${lang} You are a copywriter who writes memorable, original one-liners for video overlays. Your specialty here: original motivational quotes for short-form video overlays.

BRIEF:
Subject: "${subject}"
Niche: ${niche || 'general'}
Platform: ${platformLabel}
Tone: ${tone}
Target Audience: ${target}${style ? `\nStyle: ${style}` : ''}${hook ? `\nOpening hook to build on: ${hook}` : ''}

${context ? `REFERENCE PATTERNS (inspiration only, never copy):\n${context}\n\n` : ''}PLATFORM: adapt to the conventions of the platform named in the brief.

TASK: Write exactly 10 original quotes.

RULES:
- Each quote is original, under 20 words, and speakable in a few seconds
- No attribution to real people and no cliches like "believe in yourself"
- Under 20 words each, with rhythm that reads well on screen
- Vary the angle: discipline, failure, patience, identity, action
- No cliches and no attribution to real people
- Write for the subject above; do not drift into generic advice
- Never fabricate statistics, quotes from real people, or claims about real accounts

FORMAT: Return one quote per line, without quotation marks, numbering, or bullets.`;
};

export const parseOutput = (output) => {
    return output.split('\n')
        .map(line => line.trim().replace(/^(?:\d+[.)]|[-*•→»])\s*/, '').trim())
        .filter(line => weightedLength(line) > 10 && !line.endsWith(':') && !line.match(/^(here are|here's|sure|note|rules?|format|---)/i))
        .slice(0, 10);
};

export default { buildPrompt, parseOutput };
