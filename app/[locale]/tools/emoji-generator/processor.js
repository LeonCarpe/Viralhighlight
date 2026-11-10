import { LOCALE_ENGLISH_NAMES } from '../../../../lib/i18n/locales';
import { weightedLength } from '../../../../lib/tools/text-length';
export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'instagram', tone = 'fun' } = input;
    const lang = `Write everything in ${LOCALE_ENGLISH_NAMES[locale] ?? 'English'}.`;

    const platformEmojiRules = {
        instagram: 'Instagram: 2-5 emojis per caption is optimal. Use emojis as visual rhythm markers and paragraph separators, not as sentence fillers. Emojis at the START of a line increase stop rate. Fire 🔥, lightning ⚡, and crystal ball 🔮 perform well for ${niche} content. Avoid: clapping hands (overused), meaningless hearts after every sentence.',
        tiktok: 'TikTok: 1-3 emojis maximum in caption (short cap). Use 1 emoji that reinforces the hook emotion. In video comments, emojis trigger higher reply counts. In-video text overlays with emojis increase text-stop rate.',
        twitter: 'Twitter/X: Use emojis sparingly — 0-2 per tweet. When used, they should add visual variety or emotional punch to a specific word. Avoid emoji-heavy tweets for thought leadership content. Works well for polls, question tweets, and thread starters.',
        youtube: 'YouTube: In video titles, 0 emojis (they can hurt CTR). In thumbnails, emojis or emoji-inspired faces help. In descriptions and community posts, 2-4 emojis work well for scannability. In end screens and cards, emoji arrows 👇→ drive click behavior.',
    };

    return `${lang} You are a visual communication and emoji strategy expert who has analyzed how different emoji combinations affect engagement rates across every major social platform. You understand the psychology of visual processing on mobile — how emojis create rhythm, signal emotion, and guide the eye through content.

EMOJI STRATEGY REQUEST:
Topic/Content: "${topic || niche}"
Platform: ${platform.toUpperCase()}
Tone: ${tone}
Niche: ${niche || 'general'}

PLATFORM EMOJI INTELLIGENCE:
${platformEmojiRules[platform] || platformEmojiRules.instagram}

EMOJI PSYCHOLOGY YOU APPLY:
- Emojis at the START of a line create a visual "bullet" that makes content scannable on mobile
- Surprise emojis (🤯😱🔥) trigger the same dopamine as the actual content — they prime the emotion before the words
- Emojis that CONTRAST with the message create cognitive surprise (😭 before a success story)
- Too many emojis = Instagram circa 2015 = low-trust signal for most niches above 18yo demographic
- Best performing emoji categories for ${niche || topic}: action (⚡🔥💥), signal (👇➡️✅), emotion (🤯😤💀), identity (🎯💡🚀)

Generate all sections clearly labeled and ready to copy:

CAPTION STARTERS (5 options):
[5 emoji + opening phrase combos that would stop a scroll. Each must create immediate emotional context for the ${topic || niche} content. Make the emoji MATCH or CONTRAST the emotion deliberately.]

POWER EMOJI SETS FOR THIS NICHE (3 themed collections):
Set A — HIGH ENERGY: [8-10 emojis that signal excitement, achievement, and transformation for ${topic || niche} content]
Set B — TRUST & AUTHORITY: [8-10 emojis that signal credibility, data, and expertise for ${topic || niche} content]
Set C — COMMUNITY & RELATABILITY: [8-10 emojis that signal shared struggle, humor, and connection for the ${niche || topic} audience]

VISUAL STORY SEQUENCES (4 emoji-only narratives):
[4 sequences of 4-6 emojis that tell a mini-story about the ${topic || niche} experience — the struggle, the discovery, the transformation]

STRATEGIC BULLET ALTERNATIVES (8 emojis):
[8 single emojis that work better than a plain bullet point for ${platform.toUpperCase()} posts in this niche — pick emojis with specific meaning for this niche]

COMPLETE CAPTION EXAMPLES WITH EMOJI STRATEGY (3 captions):
[3 complete captions showing ideal emoji placement, density, and selection for ${topic || niche} content on ${platform.toUpperCase()}. Each caption should demonstrate a different emotional approach: one urgent, one inspirational, one educational. Show exactly how many emojis to use and where to place them.]`;
};

export const parseOutput = (output) => {
    const sections = output.split(/\n(?=[A-Z][A-Z &()]+.*:)/).filter(s => s.trim().length > 5);
    return weightedLength(sections) > 1 ? sections.map(s => s.trim()) : output.split('\n').filter(l => l.trim().length > 3);
};

export default { buildPrompt, parseOutput };
