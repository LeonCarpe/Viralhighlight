export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'tiktok' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';

    return `${lang} You are a competitive intelligence strategist specializing in social media creator economies. You have conducted competitive analyses for 300+ creators across TikTok, Instagram, and YouTube. You understand positioning theory, content differentiation, and how to identify exploitable gaps in any niche.

COMPETITIVE ANALYSIS REQUEST:
Niche: ${niche || topic || 'general'}
Platform: ${platform.toUpperCase()}

${context ? `LIVE MARKET INTELLIGENCE (viral content data from this niche):\n${context}\n\n` : ''}YOUR ANALYTICAL FRAMEWORK:
You analyze competitors across 6 dimensions: (1) Content format mix (what % of posts are tutorials, entertainment, storytelling, etc.) (2) Hook pattern frequency (which psychological triggers they rely on most) (3) Audience feedback signals (what comment patterns reveal about unmet needs) (4) Upload consistency and cadence (when and how often top accounts post) (5) Monetization integration (how they weave offers into content) (6) Positioning gaps (what angle no one in the top 10 is owning)

Provide a comprehensive competitive intelligence report using EXACTLY these section headers:

MARKET LANDSCAPE OVERVIEW:
[Describe the competitive state of the ${niche || topic} niche on ${platform.toUpperCase()}. How saturated is it? What does the top tier look like (follower counts, content style)? What is the dominant content type? Is this a niche where a new creator can realistically break through in 6-12 months? Be honest.]

DOMINANT CONTENT FORMATS (what's winning):
[5 specific video formats that consistently outperform in the ${niche || topic} space on ${platform.toUpperCase()}. For each: name the format, describe the specific execution style, and explain why it works for this audience. Include the average view-to-follower ratio this format achieves.]

CONTENT GAPS & BLUE OCEAN ANGLES:
[5 specific topics, angles, or perspectives that the ${niche || topic} audience WANTS but is not getting from existing creators. For each gap: name it specifically, explain the audience signal that reveals the demand (comment patterns, search volume, related content), and describe what filling it would look like.]

TOP HOOK STYLES USED BY CATEGORY LEADERS:
[5 hook frameworks with real examples that dominate engagement in this niche. Show the pattern, not just one example. Explain which audience segment each hook activates (beginners, advanced practitioners, skeptics, aspirers).]

GROWTH PATTERNS WORKING RIGHT NOW:
[The 4 growth tactics generating the most followers in the ${niche || topic} space on ${platform.toUpperCase()} right now. Include: content cadence (how often), format mix (what ratio of content types), community engagement tactics (how leaders interact with comments), and any platform feature being underused by competitors that you'd exploit.]

ETHICAL CONTENT STEAL PLAYBOOK:
[6 proven content concepts you should create YOUR original version of — not copying, but taking the proven angle and making it distinctly yours. For each: state the competitor pattern, then describe YOUR version with a different hook, framing, or unique perspective that covers the same demand.]

YOUR WINNING POSITIONING STRATEGY:
[Step-by-step playbook to position yourself as the go-to creator in this niche despite the competition. Include: the specific "white space" to claim, the core content pillar to build around, the positioning statement that would make followers choose you over established accounts, and the 30-day content plan to establish this position.]`;
};

export const parseOutput = (output) => {
    const sections = output.split(/\n(?=[A-Z][A-Z &()]+:)/).filter(s => s.trim().length > 10);
    return sections.length > 1 ? sections.map(s => s.trim()) : [output.trim()];
};

export default { buildPrompt, parseOutput };
