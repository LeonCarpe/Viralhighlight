import { LOCALE_ENGLISH_NAMES } from '../../../../lib/i18n/locales';
import { weightedLength } from '../../../../lib/tools/text-length';
export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'instagram', tone = 'engaging', target = 'general audience' } = input;
    const lang = `Write everything in ${LOCALE_ENGLISH_NAMES[locale] ?? 'English'}.`;

    const platformCapRules = {
        instagram: 'Instagram: Max 2,200 chars but only first 125 show before "more" tap. The hook MUST earn the tap. Use strategic line breaks — single-sentence lines are 3x more readable on mobile. End with a save or share CTA (saves trigger Explore push). 2-4 targeted hashtags at the end.',
        tiktok: 'TikTok: Keep under 150 chars visible before cut. The caption appears DURING the video on many devices — make it reinforce the hook, not repeat it. 1-2 emojis max. End with a comment prompt (comments are the highest algorithm signal on TikTok). 3-4 hashtags.',
        twitter: 'Twitter/X: 280 char limit. Write like you\'re texting a smart friend — punchy, direct, no fluff. No hashtags unless trending. A controversial opinion or strong take gets 10x more retweets than tips. Leave space for quote tweets.',
        youtube: 'YouTube: Description first 100 chars show in search previews. Use keyword-rich opening sentence. Include timestamps, links, and a clear subscription CTA. The description helps YouTube understand and rank the video — make it content-dense.',
        linkedin: 'LinkedIn: Professional but human. First 200 chars show before "see more". Start with a bold claim or counterintuitive insight. Use line breaks generously. End with a specific question to drive comments (comment velocity = distribution on LinkedIn).',
    };

    const charLimits = { twitter: 280, tiktok: 150, youtube: 5000, linkedin: 3000, instagram: 2200 };
    const charLimit = charLimits[platform] || 2200;

    return `${lang} You are a social media copywriter and conversion expert who has written captions that generated 200M+ combined views. You understand the exact psychological mechanics that make someone stop scrolling, tap "more", save, or share content on ${platform.toUpperCase()}.

CAPTION BRIEF:
Topic: "${topic || niche}"
Niche: ${niche || 'general'}
Platform: ${platform.toUpperCase()}
Tone: ${tone}
Target Audience: ${target}
Character Limit: ${charLimit} characters

${context ? `VIRAL REFERENCE DATA (study the patterns, don't copy):\n${context}\n\n` : ''}PLATFORM-SPECIFIC CAPTION INTELLIGENCE:
${platformCapRules[platform] || platformCapRules.instagram}

CAPTION QUALITY RULES:
- The first 10 words are EVERYTHING. Test: cover the rest and ask "would I stop scrolling for this?"
- NEVER start with: "I", "We", "Our", "In this post", "Check out", "Are you", "Have you ever"
- Show, don't tell: instead of "This is important", write "Most [niche] creators skip this and wonder why they're stuck"
- Emojis: 2-4 maximum, placed strategically to add visual rhythm, not as decoration
- White space: use single-sentence lines for mobile readability (long paragraphs = swipe away)
- CTAs must give a REASON to act: "Save this when you need [specific outcome]" beats "Save this post"

CAPTION FRAMEWORKS TO USE (use a different one for each caption):
A) POV OPENING: "POV: You finally figured out why [common problem in niche] happens..."
B) BRUTAL TRUTH: "Nobody in [niche] talks about [uncomfortable truth]. Here's why..."
C) THE CONTRAST: "6 months ago: [negative state]. Today: [positive result]. One thing changed."
D) THE CHECKLIST: "You're ready to [niche goal] if you can say yes to these 5 things:"
E) THE CHALLENGE: "I dare you to try this [niche technique] for 7 days and tell me it doesn't work."
F) THE DATA HOOK: "[Specific stat or number] [niche people/creators] don't know this yet."

Generate exactly 6 captions using the frameworks above (vary them). Separate each with "---". Each caption must be complete and ready to post.`;
};

export const parseOutput = (output) => {
    return output.split('---')
        .map(s => s.trim())
        .filter(s => weightedLength(s) > 20)
        .slice(0, 6);
};

export default { buildPrompt, parseOutput };
