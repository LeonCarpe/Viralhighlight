import { LOCALE_ENGLISH_NAMES } from '../../../../lib/i18n/locales';
import { weightedLength } from '../../../../lib/tools/text-length';
export const buildPrompt = (input, locale, context) => {
    const { topic, niche, name, platform = 'tiktok', tone = 'engaging', target = 'general audience', style, hook } = input;
    const lang = `Write everything in ${LOCALE_ENGLISH_NAMES[locale] ?? 'English'}.`;
    const subject = topic || niche || name || 'general';
    const platformLabel = platform.toUpperCase();

    return `${lang} You are a brand naming strategist who has named hundreds of creator and business handles. Your specialty here: usernames for aspiring and working models with an editorial aesthetic.

BRIEF:
Subject: "${subject}"
Niche: ${niche || 'general'}
Platform: ${platformLabel}
Tone: ${tone}
Target Audience: ${target}${style ? `\nStyle: ${style}` : ''}${hook ? `\nOpening hook to build on: ${hook}` : ''}

${context ? `REFERENCE PATTERNS (inspiration only, never copy):\n${context}\n\n` : ''}PLATFORM: adapt to the conventions of the platform named in the brief.

TASK: Generate exactly 15 username ideas.

RULES:
- Favor elegant, fashion-forward sounds; avoid cringe words like "official" or "model" overload
- Mix first-name styles, soft words, and minimal abstract handles
- No spaces, no @ symbol, maximum 20 characters
- Easy to pronounce and spell on first hearing; no trailing numbers
- Mix styles: brandable made-up word, keyword + power word, verb brand, underscore readable, short punchy
- Write for the subject above; do not drift into generic advice
- Never fabricate statistics, quotes from real people, or claims about real accounts

FORMAT: Return one username per line, with no explanation.`;
};

export const parseOutput = (output) => {
    return output.split('\n')
        .map(line => line.trim().replace(/^@/, '').replace(/^(?:\d+[.)]|[-*•→»])\s*/, '').replace(/^@/, ''))
        .filter(line => weightedLength(line) > 2 && weightedLength(line) <= 25 && !/\s/.test(line) && !line.match(/^(here|sure|note|style|rule)/i))
        .slice(0, 15);
};

export default { buildPrompt, parseOutput };
