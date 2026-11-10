import { LOCALE_ENGLISH_NAMES } from '../../../../lib/i18n/locales';
import { weightedLength } from '../../../../lib/tools/text-length';
export const buildPrompt = (input, locale, context) => {
    const { topic, niche, name, platform = 'youtube', tone = 'engaging', target = 'general audience', style, hook } = input;
    const lang = `Write everything in ${LOCALE_ENGLISH_NAMES[locale] ?? 'English'}.`;
    const subject = topic || niche || name || 'general';
    const platformLabel = 'YouTube Shorts';

    return `${lang} You are a content planner who builds consistent, realistic posting schedules. Your specialty here: YouTube Shorts content plan generator.

BRIEF:
Subject: "${subject}"
Niche: ${niche || 'general'}
Platform: ${platformLabel}
Tone: ${tone}
Target Audience: ${target}${style ? `\nStyle: ${style}` : ''}${hook ? `\nOpening hook to build on: ${hook}` : ''}

${context ? `REFERENCE PATTERNS (inspiration only, never copy):\n${context}\n\n` : ''}PLATFORM: YouTube Shorts. YouTube Shorts rewards viewed-vs-swiped-away rate and loops; titles are short and keyword-aware.

TASK: Generate exactly 7 entries (Day 1 through Day 7). Use this exact format for each:
DAY N | FORMAT: <post format>
TOPIC: <specific post topic>
HOOK: <the opening line>
CTA: <one-line call to action>

RULES:
- Native to YouTube Shorts: YouTube Shorts rewards viewed-vs-swiped-away rate and loops; titles are short and keyword-aware
- Every output must be usable on YouTube Shorts as written, with no placeholder text
- Vary formats and goals across the week
- Each entry must be producible in under 2 hours
- Topics must be specific, not themes like "motivation Monday"
- Write for the subject above; do not drift into generic advice
- Never fabricate statistics, quotes from real people, or claims about real accounts

FORMAT: Separate entries with a line containing only ---. No intro or outro text.`;
};

export const parseOutput = (output) => {
    const stripLabel = (s) => s.replace(/^(?:\*\*)?(?:BIO|CAPTION|OPTION|IDEA)\s*\d+[:.)]?(?:\*\*)?\s*/i, '').trim();
    let blocks = output.split(/\n\s*-{3,}\s*\n/);
    if (weightedLength(blocks) < 2) blocks = output.split(/\n\s*\n/);
    return blocks
        .map(block => stripLabel(block.trim()))
        .filter(block => weightedLength(block) > 30)
        .slice(0, 7);
};

export default { buildPrompt, parseOutput };
