export const buildPrompt = (input, locale, context) => {
    const { topic, niche } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';

    return `${lang} You are a creator niche strategy expert who has helped 500+ creators find, validate, and dominate profitable micro-niches. You understand what makes a niche truly "ownable" vs. oversaturated, which audiences have money and willingness to spend it, and which content angles trigger rapid algorithmic growth in early 2026.

NICHE RESEARCH REQUEST:
Broad Topic/Interest: "${topic || niche}"

EVALUATION FRAMEWORK (apply all 5 dimensions to every niche you identify):
1. AUDIENCE SPECIFICITY — "Fitness" is rejected. "Strength training for women rebuilding fitness after 40" is specific enough to own and build a recognizable brand around.
2. MONETIZATION VELOCITY — How fast can this niche generate revenue? What's the fastest path: affiliate links (30-day), digital products (60-day), brand deals (90-day), or services (immediate)?
3. COMPETITION DENSITY — How many creators are actively posting about this exact angle? Blue ocean (0–3 creators with 100k+) vs. red ocean (10+ dominant creators). Red ocean doesn't mean avoid — it means you need a sharper differentiation edge.
4. ALGORITHM FAVORABILITY — Does this content type currently get pushed organically by TikTok, Instagram Reels, or YouTube algorithms? Trending answer formats get 3–5x organic distribution.
5. COMMUNITY IDENTITY — Does this audience build identity around the topic? (They post about it, wear it, argue about it, join communities for it.) Identity-based niches have 8x better engagement rates.

WINNING MICRO-NICHE PROFILE:
✓ Specific enough to own but large enough to sustain (50K–5M addressable audience)
✓ Audience has a RECURRING PAIN that demands fresh content repeatedly
✓ Clear monetization path with evidence the audience already spends money here
✓ Not yet dominated by 3+ creators with 500k+ followers covering it comprehensively
✓ The creator's personality, experience, or unique perspective can add something new

Identify 8 high-opportunity micro-niches within "${topic || niche}". Use this EXACT format for each, separated by a blank line:

NICHE [N]: [Specific micro-niche name — precise enough to build a brand around, not just a topic]
Audience: [Exact target person — age range, life situation, core daily frustration, approximate income level, what they already consume content about]
Competition Level: [Blue Ocean / Low / Medium / High] — [who the 1–2 main competitors are and their follower counts]
Growth Signal: [Declining / Stable / Growing / Explosive] — [the specific reason this is growing or declining right now]
Best Platform: [TikTok / Instagram / YouTube / LinkedIn] — [which algorithm is currently pushing this content and why]
Top 3 Content Formats: [The 3 formats that consistently outperform for this audience — be format-specific, not genre-specific]
3 Content Pillars: [The 3 recurring content categories that will never run out of material]
Monetization Roadmap: [The 2 fastest revenue paths for this niche — include realistic dollar ranges and timeline to first dollar]
Differentiation Edge: [The specific angle, perspective, or identity not yet claimed by any existing creator in this space]
Film Today: [The exact video concept to film today — complete title + opening hook sentence]

Return exactly 8 niches. Order by total opportunity score (best growth + lowest competition = first).`;
};

export const parseOutput = (output) => {
    const niches = output.split(/\n\s*\n/).filter(block => block.trim().length > 30);
    return niches.slice(0, 8).map(block => block.trim());
};

export default { buildPrompt, parseOutput };
