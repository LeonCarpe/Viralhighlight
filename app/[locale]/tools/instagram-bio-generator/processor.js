import { LOCALE_ENGLISH_NAMES } from '../../../../lib/i18n/locales';
import { weightedLength } from '../../../../lib/tools/text-length';
export const buildPrompt = (input, locale, context) => {
    const { topic, niche, name, platform = 'instagram', tone = 'engaging', target = 'general audience', style, hook } = input;
    const lang = `Write everything in ${LOCALE_ENGLISH_NAMES[locale] ?? 'English'}.`;
    const subject = topic || niche || name || 'general';
    const platformLabel = 'Instagram';

    return `${lang} You are a profile copywriter who writes bios that convert profile views into follows. Your specialty here: Instagram bio generator.

BRIEF:
Subject: "${subject}"
Niche: ${niche || 'general'}
Platform: ${platformLabel}
Tone: ${tone}
Target Audience: ${target}${style ? `\nStyle: ${style}` : ''}${hook ? `\nOpening hook to build on: ${hook}` : ''}

${context ? `REFERENCE PATTERNS (inspiration only, never copy):\n${context}\n\n` : ''}PLATFORM: Instagram. Instagram rewards saves, shares, and Reels watch time; carousels and Reels both matter.
BIO CHARACTER LIMIT: 150 characters maximum per bio.

TASK: Write exactly 5 bios that each use a different formula (what-you-get, credibility, personality, mission, call to action).

RULES:
- Native to Instagram: Instagram rewards saves, shares, and Reels watch time; carousels and Reels both matter
- Every output must be usable on Instagram as written, with no placeholder text
- Real, finished bio text, not descriptions of a bio
- Use line breaks and at most 2 emojis per bio
- Stay strictly within the platform bio character limit given below
- Write for the subject above; do not drift into generic advice
- Never fabricate statistics, quotes from real people, or claims about real accounts

FORMAT: Separate bios with a line containing only ---. No numbering, no labels.`;
};

export const parseOutput = (output) => {
    const stripLabel = (s) => s.replace(/^(?:\*\*)?(?:BIO|CAPTION|OPTION|IDEA)\s*\d+[:.)]?(?:\*\*)?\s*/i, '').trim();
    let blocks = output.split(/\n\s*-{3,}\s*\n/);
    if (weightedLength(blocks) < 2) blocks = output.split(/\n\s*\n/);
    return blocks
        .map(block => stripLabel(block.trim()))
        .filter(block => weightedLength(block) > 10)
        .slice(0, 5);
};

export default { buildPrompt, parseOutput };
