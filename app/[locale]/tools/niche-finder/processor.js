import { LOCALE_ENGLISH_NAMES } from '../../../../lib/i18n/locales';
import { weightedLength } from '../../../../lib/tools/text-length';
export const buildPrompt = (input, locale, context) => {
    const { topic, niche } = input;
    const lang = `Write everything in ${LOCALE_ENGLISH_NAMES[locale] ?? 'English'}.`;

    return `${lang} You are a creator niche strategy expert who has helped 500+ creators find and dominate profitable micro-niches. You understand what makes a niche truly ownable versus oversaturated.

NICHE RESEARCH REQUEST:
Broad Topic/Interest: "${topic || niche}"

EVALUATION FRAMEWORK for each niche:
- Audience specificity: specific enough to build a brand, not just a broad topic
- Monetization velocity: how fast can this niche generate revenue?
- Competition density: how many creators dominate this exact angle?
- Algorithm favorability: does this content get pushed organically right now?
- Community identity: does the audience build identity around this topic?

Identify 8 high-opportunity micro-niches within "${topic || niche}". For EACH niche output EXACTLY this block format, separated by a blank line:

name: <specific micro-niche name — precise enough to build a brand around>
competition: <Low or Medium or High>
trend: <number from 1 to 10 indicating growth momentum>
idea: <one specific video concept to film today — complete title>
why: <one sentence explaining why this niche is a real opportunity right now>

Rules:
- competition must be exactly one of: Low, Medium, High
- trend must be a single number 1-10
- Do not include any other fields or labels
- Separate each niche block with a blank line
- Return ONLY the 8 blocks, no intro text, no headers`;
};

export const parseOutput = (output) => {
    const niches = output.split(/\n\s*\n/).filter(block => weightedLength(block.trim()) > 30);
    return niches.slice(0, 8).map(block => block.trim());
};

export default { buildPrompt, parseOutput };
