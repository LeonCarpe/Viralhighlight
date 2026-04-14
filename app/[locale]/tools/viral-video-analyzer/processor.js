export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'tiktok' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';

    const platformDistribMechanics = {
        tiktok: 'TikTok (2026): Algorithm favors "Content Density" and "Loop Cohesion". Key signals: (1) Retention at 10% mark (the "Early Hook"), (2) Shares-to-follows ratio, (3) Keyword density in captions for SEO search, (4) In-app editing signals (using native text/sounds), (5) Re-watch duration vs video length.',
        instagram: 'Instagram Reels (2026): Prioritizes "Interaction Velocity" and "Interest Graph Alignment". Key signals: (1) Prompted saves (asking to save for later), (2) DM shares (the #1 viral factor), (3) Engagement with "Interactive Stickers" if present, (4) Direct-to-camera eye contact in first 2s.',
        youtube: 'YouTube (2026): Driven by "CTR-AVD Equilibrium" and "Thumbnail Consistency". Key signals: (1) Retention spikes during "Value Revelations", (2) "Suggested Video" click-through rate, (3) Community post engagement linkage, (4) Keyword relevance in first 200 words of transcript.',
    };

    return `${lang} You are a viral content reverse-engineering expert who has dissected 5,000+ viral videos to identify the exact formulas, triggers, and mechanics that cause content to explode. You know the difference between content that goes viral once and content that builds a channel systematically.

ANALYSIS REQUEST:
Topic/Content Type: "${topic || niche}"
Platform: ${platform.toUpperCase()}
Niche: ${niche || 'general'}

${context ? `REAL VIRAL CONTENT DATA (use these patterns as primary evidence):\n${context}\n\n` : ''}PLATFORM DISTRIBUTION MECHANICS:
${platformDistribMechanics[platform] || platformDistribMechanics.tiktok}

Provide a complete viral analysis using EXACTLY these section headers:

TOP HOOK PATTERNS (3 working right now):
[Name 3 specific hook frameworks dominating viral content in the ${niche || topic} niche on ${platform.toUpperCase()}. For EACH: name the pattern, give a concrete example, and explain WHY this specific hook triggers the watch reflex in this audience. Not generic — pull from what actually works in this niche specifically.]

CONTENT STRUCTURE BREAKDOWN:
[How do the most-viewed videos in this niche structure their content? Give a second-by-second breakdown: Hook (0-3s), tension building (3-15s), value delivery (15-45s), retention spike (45-55s), CTA (55-60s). What happens at each stage that keeps people watching? What is the "retention secret" in this specific niche?]

THE 5 PSYCHOLOGICAL TRIGGERS:
[Name 5 specific psychological mechanisms activated in the most viral ${niche || topic} content. Go beyond "curiosity" and "entertainment" — be specific: Social comparison? FOMO? Identity reinforcement? Status signaling? Embarrassment avoidance? Explain how each trigger manifests in THIS specific niche's top content.]

PLATFORM DISTRIBUTION TACTICS (${platform.toUpperCase()}-specific):
[3 mechanics specific to ${platform.toUpperCase()} that the most-shared ${niche || topic} content exploits. Include: pacing choices, visual or audio patterns, caption strategy, posting timing, and any format-specific feature (duets, polls, cards, etc.) that boosts distribution.]

WHAT DRIVES COMMENTS, SAVES & SHARES:
[What specifically triggers each action in the ${niche || topic} audience? Comments: what makes them feel compelled to respond? Saves: what content makes them think "I need to come back to this"? Shares: what makes them tag a specific friend? Give concrete examples for each.]

YOUR 7-STEP REPLICATION BLUEPRINT:
Step 1: [Hook selection — which framework to use and why]
Step 2: [Opening setup — exactly what to say in first 3 seconds]
Step 3: [Stakes establishment — how to make viewer care in seconds 3-10]
Step 4: [Value structure — how to deliver the core insight to maximize retention]
Step 5: [Retention spike — the twist or reveal to use at the 80% mark]
Step 6: [CTA optimization — the specific CTA that works best for this content type]
Step 7: [Post-publishing — what to do in first 30 minutes to maximize algorithm push]`;
};

export const parseOutput = (output) => {
    const sections = output.split(/\n(?=[A-Z][A-Z &()]+[:\n])/).filter(s => s.trim().length > 10);
    return sections.length > 1 ? sections.map(s => s.trim()) : [output.trim()];
};

export default { buildPrompt, parseOutput };
