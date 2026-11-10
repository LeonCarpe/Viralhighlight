import { LOCALE_ENGLISH_NAMES } from '../../../../lib/i18n/locales';
import { weightedLength } from '../../../../lib/tools/text-length';
export const buildPrompt = (input, locale, context) => {
    const { topic, niche, name, platform = 'youtube', tone = 'engaging', target = 'general audience', style, hook } = input;
    const lang = `Write everything in ${LOCALE_ENGLISH_NAMES[locale] ?? 'English'}.`;
    const subject = topic || niche || name || 'general';
    const platformLabel = 'YouTube Shorts';

    return `${lang} You are a short-form scriptwriter who writes in the exact words a creator says on camera. Your specialty here: a YouTube channel description (About section).

BRIEF:
Subject: "${subject}"
Niche: ${niche || 'general'}
Platform: ${platformLabel}
Tone: ${tone}
Target Audience: ${target}${style ? `\nStyle: ${style}` : ''}${hook ? `\nOpening hook to build on: ${hook}` : ''}

${context ? `REFERENCE PATTERNS (inspiration only, never copy):\n${context}\n\n` : ''}PLATFORM: YouTube Shorts. YouTube Shorts rewards viewed-vs-swiped-away rate and loops; titles are short and keyword-aware.

TASK: Write one complete script in exactly 5 labeled sections: HOOK, SETUP, MAIN POINT, TWIST OR PROOF, CALL TO ACTION. Start each section with its label and a colon.

RULES:
- Put the promise and the upload cadence in the first 2 lines because only those show before the fold
- Include sections: what the channel is, who it is for, upload schedule, business contact placeholder
- Write the actual words to say, not descriptions of what to say
- Add [on-screen text] or [B-roll] cues in brackets where useful
- Whole script stays under 220 words and reads naturally aloud
- Write for the subject above; do not drift into generic advice
- Never fabricate statistics, quotes from real people, or claims about real accounts

FORMAT: Separate the 5 sections with a line containing only ---.`;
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
