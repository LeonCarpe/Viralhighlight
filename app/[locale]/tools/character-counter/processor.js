import { LOCALE_ENGLISH_NAMES } from '../../../../lib/i18n/locales';
import { weightedLength } from '../../../../lib/tools/text-length';
export const buildPrompt = (input, locale) => {
    const lang = `Write everything in ${LOCALE_ENGLISH_NAMES[locale] ?? 'English'}.`;
    const text = input.text || input.topic || '';
    const charCount = text.length;
    const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
    const lineCount = text.split('\n').filter(l => l.trim()).length;

    const platformLimits = [
        { name: 'TikTok Caption', limit: 2200, visible: 150 },
        { name: 'Instagram Caption', limit: 2200, visible: 125 },
        { name: 'Twitter/X Post', limit: 280, visible: 280 },
        { name: 'YouTube Title', limit: 100, visible: 60 },
        { name: 'Instagram Bio', limit: 150, visible: 150 },
        { name: 'LinkedIn Post', limit: 3000, visible: 210 },
    ].map(p => `${p.name}: ${charCount <= p.limit ? '✓ fits' : `✗ ${charCount - p.limit} chars over limit`} (${charCount}/${p.limit} chars; ${charCount <= p.visible ? 'full text visible' : `only first ${p.visible} visible before cutoff`})`).join('\n');

    return `${lang} You are a professional social media copywriter and conversion optimization expert who has analyzed 50,000+ posts across TikTok, Instagram, YouTube, and X. You deeply understand how caption length, hook strength, and readability directly affect algorithm reach and follower engagement.

TEXT TO ANALYZE (${charCount} characters | ${wordCount} words | ${lineCount} non-empty lines):
"""
${text || '[No text provided — give general advice on writing viral social media copy]'}
"""

PLATFORM FIT STATUS:
${platformLimits}

Provide your expert analysis using EXACTLY these section headers:

COUNTS & PLATFORM FIT:
[State exact character/word/line counts. List which platforms this fits and which it exceeds. Estimate reading time at 200 words/minute. Name the 1-2 ideal platforms for this specific text length.]

HOOK STRENGTH (First 10 Words):
[The first 10 words determine whether someone taps "more" or scrolls past. Analyze these opening words specifically. Rate hook strength 1-10. Does it open with a bold claim, curiosity gap, or pattern interrupt? OR does it start weakly with "I", "This is", "In this", "Today"? Be specific about what's working and what's killing the first impression.]

READABILITY AUDIT:
[Rate sentence length (ideal: 8-15 words), vocabulary complexity, and mobile readability. On mobile screens, long paragraphs get skipped. Identify the 2 most problematic sentences that should be cut or broken up. Rate overall: Easy / Medium / Hard to read on phone.]

PLATFORM VERDICT:
Instagram: [Will the hook survive the 125-char cutoff? What's the CTA strength?]
TikTok: [Is this under 150 visible chars? Does it drive saves or comments?]
Twitter/X: [Fits in 280 chars? If not, what to cut? Is it punchy enough to get retweets?]
YouTube: [Is the title under 60 chars for full search visibility? Does it trigger clicks?]

OPTIMIZED REWRITES:
HOOK REWRITE: [Rewrite just the first line to maximize scroll-stopping power — same message, far more compelling]
TWITTER VERSION: [Compressed version under 240 chars — punchy, shareable]
TIKTOK CAPTION: [Under 150 chars with 1-2 strategic emojis and a clear micro-CTA]

5 SPECIFIC IMPROVEMENTS:
1. [Exact word/phrase/sentence to change — be surgical, not general]
2. [Next specific edit]
3. [Next specific edit]
4. [Next specific edit]
5. [Next specific edit]`;
};

export const parseOutput = (raw) => {
    const sections = raw.split(/\n(?=[A-Z][A-Z &()\/]+[:\n])/).filter(s => s.trim().length > 10);
    return weightedLength(sections) > 1 ? sections.map(s => s.trim()) : raw.split('\n').filter(l => l.trim().length > 0);
};

export default { buildPrompt, parseOutput };
