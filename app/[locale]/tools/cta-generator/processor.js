import { LOCALE_ENGLISH_NAMES } from '../../../../lib/i18n/locales';
import { weightedLength } from '../../../../lib/tools/text-length';
export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'instagram', tone = 'engaging' } = input;
    const lang = `Write everything in ${LOCALE_ENGLISH_NAMES[locale] ?? 'English'}.`;

    const platformCtaIntel = {
        instagram: 'Instagram CTA psychology: Saves are the MOST valuable action (saves = Explore page push). Ask for saves with a specific reason: "Save this for when you finally start [specific goal]." Comments drive immediate reach — ask a specific question with a 1-word answer (reduces friction: "Type YES if..." or "Comment your [niche metric] below"). Shares to Stories amplify reach. Follow CTAs perform best BEFORE the value delivery (create expectation), not after.',
        tiktok: 'TikTok CTA psychology: Comments are the highest-weighted signal. Ask for comments that require emotional investment: "POV: comment what your [niche situation] number is" or "Type [specific thing] if you needed this today." Duet/Stitch CTAs build community and double distribution. Follow CTAs work best mid-video when creator credibility is established. NEVER end with "Follow for more" — it signals generic content.',
        youtube: 'YouTube CTA psychology: Subscriptions build long-term compounding reach. Give a specific REASON to subscribe: "Subscribe if you want to know [specific recurring series promise]." Like CTAs work: "If this saved you hours, smash the like button — it helps the algorithm show this to someone who needs it." End screen CTAs for next video: name the specific video they should watch next and why.',
        twitter: 'Twitter/X CTA psychology: Retweet CTAs are most powerful for reach. Quote tweet CTAs ("Quote tweet with your answer") generate the highest engagement signals. Reply CTAs should ask for disagreement — controversial questions get 3x replies. Follow CTAs work when paired with a specific, recurring content promise.',
        linkedin: 'LinkedIn CTA psychology: Comments drive the most algorithmic reach (LinkedIn heavily weights comment volume). Ask for professional opinions or personal experiences. Save (bookmark) CTAs work for long-form educational content. Connection requests outperform follows for personal accounts.',
    };

    return `${lang} You are a conversion optimization expert who has tested thousands of calls-to-action across social media platforms. You know the exact psychological triggers that make someone take action vs. scroll past — the difference between "Like this post" (ignored) and "Save this when you need it most" (converts at 8x higher rate).

CTA BRIEF:
Topic/Content: "${topic || niche}"
Platform: ${platform.toUpperCase()}
Tone: ${tone}
Niche: ${niche || 'general'}

${context ? `VIRAL REFERENCE DATA:\n${context}\n\n` : ''}PLATFORM CTA INTELLIGENCE:
${platformCtaIntel[platform] || platformCtaIntel.instagram}

CTA QUALITY RULES:
- BANNED PHRASES: "Like and subscribe", "Follow for more", "Drop a comment below", "If you enjoyed", "Don't forget to"
- Great CTAs give a SPECIFIC REASON to act — the benefit the viewer gets from taking the action
- Great CTAs reduce friction — the action should feel natural, not demanded
- Great CTAs create emotional resonance — they connect the action to the viewer's specific situation
- The most powerful CTAs in ${niche || topic}: those that tie the action to the viewer's identity ("Save this if you're serious about [goal]")

Generate 2 CTAs of each type (10 total). Label each with the type. Make each feel completely different — variety of tone, psychological trigger, and angle:

COMMENT CTAs (2):
[Ask for something specific that takes under 5 seconds to respond. Make the answer give the viewer something — insight about themselves, community connection, or useful information.]

SAVE CTAs (2):
[Give a precise reason tied to a future moment when this content becomes valuable. "Save this for when..." or "Screenshot this — you'll need it when..."]

SHARE CTAs (2):
[Make sharing feel like an act of care for a specific person in the viewer's life, not just spreading content. Who specifically should they send this to and why will it help that person?]

FOLLOW CTAs (2):
[Make a specific promise about what they'll get — not "more content" but a specific recurring value: "every [frequency], I post [specific thing] that [specific result]"]

LINK-IN-BIO CTAs (2):
[Create urgency or curiosity that makes clicking feel like accessing something exclusive or time-sensitive. Tie it directly to the ${niche || topic} content just consumed.]`;
};

export const parseOutput = (output) => {
    return output.split('\n')
        .map(line => line.trim())
        .filter(line => weightedLength(line) > 15)
        .slice(0, 12);
};

export default { buildPrompt, parseOutput };
