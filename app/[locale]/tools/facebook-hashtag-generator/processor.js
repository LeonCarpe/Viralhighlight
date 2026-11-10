import { LOCALE_ENGLISH_NAMES } from '../../../../lib/i18n/locales';
import { weightedLength } from '../../../../lib/tools/text-length';
export const buildPrompt = (input, locale, context) => {
    const { topic, niche, name, platform = 'facebook', tone = 'engaging', target = 'general audience', style, hook } = input;
    const lang = `Write everything in ${LOCALE_ENGLISH_NAMES[locale] ?? 'English'}.`;
    const subject = topic || niche || name || 'general';
    const platformLabel = 'Facebook';

    return `${lang} You are a hashtag strategist who builds relevant, non-spammy hashtag sets. Your specialty here: Facebook hashtag generator.

BRIEF:
Subject: "${subject}"
Niche: ${niche || 'general'}
Platform: ${platformLabel}
Tone: ${tone}
Target Audience: ${target}${style ? `\nStyle: ${style}` : ''}${hook ? `\nOpening hook to build on: ${hook}` : ''}

${context ? `REFERENCE PATTERNS (inspiration only, never copy):\n${context}\n\n` : ''}PLATFORM: Facebook. Facebook rewards shares, comments, and community-style conversation; older and local audiences respond to clarity and warmth.

TASK: Write exactly 5 ready-to-paste hashtag sets of 8 hashtags each. Each set mixes 2 broad, 3 mid-size, and 3 niche tags.

RULES:
- Native to Facebook: Facebook rewards shares, comments, and community-style conversation; older and local audiences respond to clarity and warmth
- Every output must be usable on Facebook as written, with no placeholder text
- Every hashtag must be directly relevant to the topic
- No banned, spammy, or empty tags such as #fyp #viral #love #instagood
- Never state post counts or claim a tag is trending right now
- Write for the subject above; do not drift into generic advice
- Never fabricate statistics, quotes from real people, or claims about real accounts

FORMAT: Return one set per line, hashtags separated by single spaces. No numbering, no labels, no other text.`;
};

export const parseOutput = (output) => {
    const tags = output.match(/#[\p{L}\p{N}_]+/gu) ?? [];
    const sets = output.split('\n')
        .map(line => (line.match(/#[\p{L}\p{N}_]+/gu) ?? []))
        .filter(found => weightedLength(found) >= 3)
        .map(found => found.join(' '));
    if (weightedLength(sets) > 0) return sets.slice(0, 5);
    const chunks = [];
    for (let i = 0; i < tags.length; i += 8) chunks.push(tags.slice(i, i + 8).join(' '));
    return chunks.filter(chunk => weightedLength(chunk) > 5).slice(0, 5);
};

export default { buildPrompt, parseOutput };
