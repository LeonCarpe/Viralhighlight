import { LOCALE_ENGLISH_NAMES } from '../../../../lib/i18n/locales';
import { weightedLength } from '../../../../lib/tools/text-length';
export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'instagram' } = input;
    const lang = `Write everything in ${LOCALE_ENGLISH_NAMES[locale] ?? 'English'}.`;

    return `${lang} You are a personal brand naming strategist who has named 300+ creator brands across TikTok, Instagram, and YouTube. You understand what makes a username memorable, discoverable, and brand-scalable vs. what names pigeonhole a creator or are impossible to remember after one viewing.

USERNAME BRIEF:
Niche/Topic: ${niche || topic || 'general'}
Platform: ${platform.toUpperCase()}

WHAT MAKES A GREAT USERNAME (your scoring criteria):
1. PRONOUNCEABLE — Can be said aloud and remembered. If you can't say it naturally in "Follow me at...", it fails.
2. SEARCHABLE — Contains a niche keyword OR is unique enough to own (no autocomplete competition)
3. SCALABLE — Doesn't lock the creator into a sub-niche they might outgrow (e.g., "fitnessgirl27" is a prison)
4. AVAILABLE-FEELING — Doesn't feel like the 4th person to use that handle (avoid adding numbers at the end)
5. BRANDABLE — Could become a logo, a product name, a course name, a community name

HARD RULES FOR ALL USERNAMES:
- Maximum 20 characters
- No spaces (underscore if needed, but prefer none)
- No numbers at the end (looks like the handle was taken — kills first impression)
- Easy to spell on first try — no double letters, silent letters, or phonetic traps
- No generic combinations that are almost certainly taken: just checking "creator", "content", "official", "real", "the original"

GENERATE 15 USERNAMES across these distinct naming styles — 2-3 per style:

STYLE 1 — THE MENTOR NAME (authority + niche): e.g., FitMentorAlex, ThinkWithMarcus, LearnWithSarah
STYLE 2 — THE BRAND FUSION (niche word + power word): e.g., CodeVault, GlowForge, MoneyMind, FitLab
STYLE 3 — THE VERB BRAND (action + identity): e.g., BuildBold, GrowFast, EarnSmart, MoveBetter
STYLE 4 — THE "THE" BRAND (authority prefix): e.g., TheContentLab, TheFitSystem, TheSkinEdit
STYLE 5 — THE PUNCHY STANDALONE (2 syllables, memorable): e.g., Zenfit, Fuelup, Skillr, Boldco
STYLE 6 — THE UNDERSCORE NICHE (readable 3-part): e.g., the_fit_mentor, your_skin_coach, learn_with_mike
STYLE 7 — THE NUMBER BRAND (strategic placement): e.g., Fit7Days, Learn365, Build10x (number is PART of the brand concept)

Return exactly 15 usernames, one per line, WITHOUT the @ symbol, WITHOUT explanations. Just the usernames.`;
};

export const parseOutput = (output) => {
    return output.split('\n')
        .map(line => line.trim().replace(/^@/, '').replace(/^[\d.\-*•→»]\s*/, ''))
        .filter(line => weightedLength(line) > 2 && weightedLength(line) <= 25 && !line.includes(' ') && !line.match(/^(STYLE|RULE|USERNAME|WHAT|HARD|GENERATE|BRIEF|SCALE|AVAIL|BRAND|PRONOUN|SEARCH)/i))
        .slice(0, 15);
};

export default { buildPrompt, parseOutput };
