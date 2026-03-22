export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'instagram' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';

    const platformProfileIntel = {
        instagram: 'Instagram profile audit criteria: Username searchability, profile photo clarity, bio keyword optimization, story highlights (should tell a narrative), pinned posts (top 3 should be your best-performing), link-in-bio setup (single link vs. Linktree), reel covers consistency, grid aesthetic coherence.',
        tiktok: 'TikTok profile audit criteria: Username memorability and searchability, profile video effectiveness, bio CTA clarity, pinned videos (first 3 = your storefront), consistency in posting cadence (TikTok rewards accounts posting 3-5x/week), sounds and trends used, follower-to-following ratio (>1 shows authority).',
        youtube: 'YouTube profile audit criteria: Channel name (keyword-rich vs. brand name), channel art and banner, About section keyword density, playlist organization (grouped by topic = watch time boost), channel trailer for non-subscribers, end card and cards setup in videos, community posts activity.',
    };

    return `${lang} You are a social media growth strategist who has audited and optimized 2,000+ creator profiles across Instagram, TikTok, and YouTube. You identify exactly which profile elements are losing followers, which gaps are killing organic reach, and what specific actions produce measurable growth in the next 30 days.

PROFILE AUDIT REQUEST:
Niche: ${niche || topic || 'general'}
Platform: ${platform.toUpperCase()}

${context ? `VIRAL REFERENCE DATA (top performers in this niche):\n${context}\n\n` : ''}PLATFORM AUDIT FRAMEWORK:
${platformProfileIntel[platform] || platformProfileIntel.instagram}

Provide a comprehensive profile audit using EXACTLY these section headers:

PROFILE SCORE: [X/100]
[Break down the score: Bio (X/20) + Content Strategy (X/20) + Posting Consistency (X/20) + Engagement (X/20) + Growth Tactics (X/20). Explain the scoring honestly — if the score is low, say exactly why.]

BIO AUDIT:
[Rate the current bio strategy for this niche. What are the 3 specific elements that most bios in the ${niche || topic} niche are missing? Provide an example rewrite that follows the WHO-WHAT-PROOF-CTA formula. Be surgical — identify exact words or phrases to change.]

CONTENT STRATEGY GAPS:
[Name 4 specific content formats that top creators in the ${niche || topic} niche use consistently that most accounts miss. For each gap, explain WHY it works algorithmically and give a specific example video concept to fill it.]

POSTING CADENCE & TIMING:
[What is the ideal posting frequency for the ${niche || topic} niche on ${platform.toUpperCase()} right now? Give specific days and time windows backed by audience behavior in this niche. What content type should be posted on which days?]

ENGAGEMENT RATE BOOSTERS:
[5 specific tactics to increase comment, save, and share rates in the ${niche || topic} niche on ${platform.toUpperCase()}. Not generic advice — name the exact tactic, why it works for this specific audience, and what result to expect in 7-14 days.]

GROWTH ACCELERATION MOVES:
[The 3 highest-leverage growth strategies currently working for ${platform.toUpperCase()} accounts in this niche. Rank them by impact. Include one unconventional tactic that most creators in this space haven't tried yet.]

THIS WEEK'S PRIORITY LIST:
1. [Most impactful single action — specific and immediate]
2. [Second priority]
3. [Third priority]
4. [Fourth priority]
5. [Fifth priority]`;
};

export const parseOutput = (output) => {
    const sections = output.split(/\n(?=[A-Z][A-Z &()]+:)/).filter(s => s.trim().length > 10);
    return sections.length > 1 ? sections.map(s => s.trim()) : [output.trim()];
};

export default { buildPrompt, parseOutput };
