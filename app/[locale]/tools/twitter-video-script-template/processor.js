import { LOCALE_ENGLISH_NAMES } from '../../../../lib/i18n/locales';
import { weightedLength } from '../../../../lib/tools/text-length';
export const buildPrompt = (input, locale, context) => {
    const { topic, niche, name, platform = 'twitter', tone = 'engaging', target = 'general audience', style, hook } = input;
    const lang = `Write everything in ${LOCALE_ENGLISH_NAMES[locale] ?? 'English'}.`;
    const subject = topic || niche || name || 'general';
    const platformLabel = 'X (Twitter)';

    return `${lang} You are a short-form scriptwriter who writes in the exact words a creator says on camera. Your specialty here: X (Twitter) video script template.

BRIEF:
Subject: "${subject}"
Niche: ${niche || 'general'}
Platform: ${platformLabel}
Tone: ${tone}
Target Audience: ${target}${style ? `\nStyle: ${style}` : ''}${hook ? `\nOpening hook to build on: ${hook}` : ''}

${context ? `REFERENCE PATTERNS (inspiration only, never copy):\n${context}\n\n` : ''}PLATFORM: X (Twitter). X rewards concise, opinionated, reply-worthy text; each post must work within 280 characters.

TASK: Write one complete script in exactly 5 labeled sections: HOOK, SETUP, MAIN POINT, TWIST OR PROOF, CALL TO ACTION. Start each section with its label and a colon.

RULES:
- Native to X (Twitter): X rewards concise, opinionated, reply-worthy text; each post must work within 280 characters
- Every output must be usable on X (Twitter) as written, with no placeholder text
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
