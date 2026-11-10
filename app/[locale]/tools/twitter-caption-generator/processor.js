import { LOCALE_ENGLISH_NAMES } from '../../../../lib/i18n/locales';
import { weightedLength } from '../../../../lib/tools/text-length';
export const buildPrompt = (input, locale, context) => {
    const { topic, niche, name, platform = 'twitter', tone = 'engaging', target = 'general audience', style, hook } = input;
    const lang = `Write everything in ${LOCALE_ENGLISH_NAMES[locale] ?? 'English'}.`;
    const subject = topic || niche || name || 'general';
    const platformLabel = 'X (Twitter)';

    return `${lang} You are a social media copywriter whose captions drive comments, saves, and shares. Your specialty here: X (Twitter) caption generator.

BRIEF:
Subject: "${subject}"
Niche: ${niche || 'general'}
Platform: ${platformLabel}
Tone: ${tone}
Target Audience: ${target}${style ? `\nStyle: ${style}` : ''}${hook ? `\nOpening hook to build on: ${hook}` : ''}

${context ? `REFERENCE PATTERNS (inspiration only, never copy):\n${context}\n\n` : ''}PLATFORM: X (Twitter). X rewards concise, opinionated, reply-worthy text; each post must work within 280 characters.
CAPTION CEILING: 280 characters maximum.

TASK: Write exactly 6 complete, ready-to-post captions that each use a different structure (one-liner, mini-story, question, hot take, list, call to action).

RULES:
- Native to X (Twitter): X rewards concise, opinionated, reply-worthy text; each post must work within 280 characters
- Every output must be usable on X (Twitter) as written, with no placeholder text
- The first line must work before the "more" cutoff
- Vary length and emoji use; at most 3 emojis per caption
- End at least 3 captions with a prompt that invites a reply
- Write for the subject above; do not drift into generic advice
- Never fabricate statistics, quotes from real people, or claims about real accounts

FORMAT: Separate captions with a line containing only ---. No numbering, no labels.`;
};

export const parseOutput = (output) => {
    const stripLabel = (s) => s.replace(/^(?:\*\*)?(?:BIO|CAPTION|OPTION|IDEA)\s*\d+[:.)]?(?:\*\*)?\s*/i, '').trim();
    let blocks = output.split(/\n\s*-{3,}\s*\n/);
    if (weightedLength(blocks) < 2) blocks = output.split(/\n\s*\n/);
    return blocks
        .map(block => stripLabel(block.trim()))
        .filter(block => weightedLength(block) > 8)
        .slice(0, 6);
};

export default { buildPrompt, parseOutput };
