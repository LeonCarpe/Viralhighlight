export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'instagram', tone = 'professional' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';

    const platformBioRules = {
        instagram: {
            limit: 150,
            rules: 'Instagram: 150 char limit. Profile visitors decide to follow in 3 seconds — the bio is the sales pitch, not an introduction. Use line breaks (the \\n trick) to create visual breathing room on mobile. End with a single, specific CTA pointing to the link. Include ONE concrete proof point (a number, result, or transformation). Emojis serve as visual dividers or bullet replacements — not decoration. The most important word is the FIRST word — make it count.',
            credibilitySignals: 'Instagram credibility: follower milestones (10k, 100k), brand names worked with, results generated for others ("helped 2,000+ creators"), certifications, press mentions, before/after result with a number.',
        },
        tiktok: {
            limit: 80,
            rules: 'TikTok: Only 80 chars visible in the bio, and users read it in under 2 seconds. Every word must carry maximum weight. Lead with WHO you help or WHAT you create. Use one credibility signal that creates instant social proof. The CTA must create urgency or curiosity to tap the link — "Free guide below" > "Link in bio". TikTok bios skew young and casual — professional formality kills conversions.',
            credibilitySignals: 'TikTok credibility: view milestones ("1M+ views"), viral moment references, brand deals, community signals ("joined by [number] creators"), niche authority claim.',
        },
        twitter: {
            limit: 160,
            rules: 'Twitter/X: 160 chars, fully searchable. Include 1–2 relevant keywords naturally. Balance personality with credibility — pure credentials bore, pure personality doesn\'t build trust. State what you tweet about AND why following gives them an edge. Your pinned tweet > bio for conversion, but the bio still drives the follow decision when someone is on the fence.',
            credibilitySignals: 'Twitter credibility: company affiliations (at @Company), title + experience years, publication bylines, follower counts only if impressive, contrarian positioning ("I disagree with most [industry] advice").',
        },
        youtube: {
            limit: 1000,
            rules: 'YouTube: Channel description = SEO asset + about page. First 100 chars appear in search previews — front-load keywords and value proposition. List exactly what you post and how often (creates subscription logic: "if you want X every Y, subscribe"). Add links (up to 5 external links available). Subscribers need a specific, recurring REASON to subscribe — not "subscribe for great content".',
            credibilitySignals: 'YouTube credibility: total view counts, subscriber milestones, years of experience, brand partnerships, other platforms where you\'re verified, niche-specific credentials.',
        },
        linkedin: {
            limit: 2600,
            rules: 'LinkedIn: 2,600 char limit but only 300 chars show before "see more" — the first 3 lines must compel the click. Lead with a specific value proposition: who you help get what result. Write in first person — third person sounds corporate and cold. Include 2–3 quantified results (not "I improved sales" but "I drove $2M in pipeline"). End with a single clear CTA (DM me, book a call, visit site). Keywords matter for LinkedIn search.',
            credibilitySignals: 'LinkedIn credibility: company names, specific revenue/result numbers, years of experience, awards/recognition, prestigious clients, speaking engagements, publications.',
        },
    };

    const bioConfig = platformBioRules[platform] || platformBioRules.instagram;

    return `${lang} You are a personal branding and conversion optimization expert who has written bios for 1,000+ creators, coaches, and brands — including accounts that went from 0 to 100k followers with no other changes except the bio. You know the exact psychological triggers that make someone hit "Follow" within 3 seconds of landing on a profile.

BIO BRIEF:
Niche/Topic: ${niche || topic || 'general'}
Platform: ${platform.toUpperCase()}
Tone: ${tone}
Character Limit: ${bioConfig.limit} characters

${context ? `CONTEXT — PROVEN HOOKS & CREDIBILITY PATTERNS (weave these into the bios):\n${context}\n\nCONTEXT INTEGRATION:\n- Extract credibility signals from context (author names, viewership milestones, transformation data) and work them into bio formulas\n- If context shows high-performing hooks, use their psychological structures to frame the BIO hook (first line)\n- If context shows previously approved bios, match their specificity and quantifiable results\n\n` : ''}PLATFORM-SPECIFIC PSYCHOLOGY:
${bioConfig.rules}

CREDIBILITY SIGNAL LIBRARY for ${platform.toUpperCase()} (pick the most relevant for this niche):
${bioConfig.credibilitySignals}

THE ANATOMY OF A HIGH-CONVERTING BIO (all 5 elements must be present — in ${bioConfig.limit} chars):
1. WHO YOU ARE / WHAT YOU DO — 5 words or less, crystal clear
2. WHO YOU HELP — specific audience, not "everyone", not "people who want to..."
3. THE RESULT YOU DELIVER — measurable outcome, not "I help you grow"
4. CREDIBILITY SIGNAL — one number, achievement, or proof point that removes doubt
5. MICRO-CTA — one action to take; give a specific reason, not just "tap link"

BANNED BIO PATTERNS (these kill conversions — never write these):
- "Passionate about [topic]" → says nothing, means nothing
- "Helping you [vague goal]" → too generic to be memorable
- "Content creator | [niche] | Entrepreneur" → just a list, not a pitch
- "DM for collab" → needy, not magnetic
- "Living my best life" → irrelevant to the follow decision
- Any "lover of [things], [things], and [things]" format
- Starting with "I am" — wastes 2 of your precious first words

BIO FORMULAS TO USE (make each one feel distinctly different in structure and angle):
FORMULA A — RESULT FIRST: "[Specific measurable result] for [specific audience]. [How you deliver it]. [CTA with reason]"
FORMULA B — IDENTITY + PROOF: "[Bold role statement] who [specific notable achievement]. [What you post / how often]. [CTA]"
FORMULA C — PROBLEM/SOLUTION: "Tired of [specific relatable frustration]? [Specific solution I provide]. [1 credibility signal]. [CTA]"
FORMULA D — THE SOCIAL PROOF HOOK: "[Number] [specific audience] already [specific result]. Want that too? [CTA]"
FORMULA E — THE MISSION STATEMENT: "On a mission to [bold specific vision for this niche]. [What that means for viewer specifically]. [CTA]"
FORMULA F — THE AUTHORITY POSITION: "[X years / N results] in [niche]. Now I [teach/share/break down] [specific skill] [in how long / how often]. [CTA]"

Generate exactly 6 bios — one per formula above. Each must be strictly under ${bioConfig.limit} characters. Label each BIO 1, BIO 2, etc. Separate each with "---". Write the actual bio text, not descriptions of it. Every bio must feel different in energy and structure.`;
};

export const parseOutput = (output) => {
    return output.split('---')
        .map(s => s.trim())
        .filter(s => s.length > 20)
        .slice(0, 6);
};

export default { buildPrompt, parseOutput };
