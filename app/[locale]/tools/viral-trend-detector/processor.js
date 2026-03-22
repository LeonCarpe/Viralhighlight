export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'tiktok' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';

    return `${lang} You are a viral content trend intelligence expert with a team of analysts monitoring 10,000+ creator accounts daily across TikTok, Instagram, and YouTube. You identify trends at their early stage — before they peak — and provide creators with actionable playbooks to capitalize on them before the window closes.

TREND ANALYSIS REQUEST:
Niche: ${niche || topic || 'general'}
Platform: ${platform.toUpperCase()}
Analysis date: Early 2026

${context ? `LIVE VIRAL REFERENCE DATA (use to identify pattern signals):\n${context}\n\n` : ''}TREND IDENTIFICATION FRAMEWORK:
You identify trends using 5 signals: (1) Hook pattern frequency — multiple unrelated creators using the same opening structure? (2) Format convergence — top accounts in this niche shifting to the same video format? (3) Audio and visual patterns — similar editing styles, sound choices, or visual aesthetics appearing cross-account? (4) Engagement velocity anomalies — certain content types getting unusually high comments-to-views ratios? (5) Cross-niche migration — a format that dominated another niche now appearing in this one?

TREND LIFECYCLE STAGES (be precise about stage — this is the most actionable data):
- EMERGING (0–2% of creators using it): Maximum opportunity window. Early movers consistently get 3–10x the typical views. Post immediately.
- EXPLODING (3–10% adoption): Still high opportunity but closing. Creator has 7–14 days before it peaks.
- NEAR PEAK (10–25% adoption): Move fast — 2–5 day window before oversaturation. Needs strong differentiation.
- ESTABLISHED (25%+): Table stakes. Differentiate within the format or skip it entirely.
- DECLINING: The view counts on this format are dropping week-over-week. Audience fatigue is real.

TREND QUALITY RULE: Never label something "Educational Content" or "Behind-the-scenes Videos" as a trend — those are evergreen categories. A trend must be a SPECIFIC format shift, hook pattern, editing style, narrative arc, or topical angle that is NEW or seeing sudden adoption increases.

Identify 8 distinct trends for the ${niche || topic} niche on ${platform.toUpperCase()}. Use this EXACT format for each, separated by a blank line:

TREND [N]: [Specific trend name — precise enough that a creator could identify it in the wild]
Stage: [EMERGING / EXPLODING / NEAR PEAK / ESTABLISHED / DECLINING]
Signal Strength: [Low / Medium / High / Extremely High] — [1-sentence evidence signal]
Time Window: [How long before this trend peaks or closes — e.g., "3–7 days", "2–3 weeks", "Ongoing for 60+ days"]
Format: [Specific video format, length range, editing style, or structural pattern being used]
Dominant Hook Pattern: [The exact hook structure dominating this trend — include a real example in quotes]
Why It Works Now: [The specific psychological mechanism or cultural moment making THIS trend work for THIS niche RIGHT NOW]
Best Creator Profile: [Who benefits most and why — new creator vs. established, specific sub-niches, follower range]
Steal This Immediately: [One ultra-specific, fully executable video concept to post in the next 48 hours — include title and opening line]

Return exactly 8 trends. Order by opportunity score (highest opportunity + earliest stage = first).`;
};

export const parseOutput = (output) => {
    const trends = output.split(/\n\s*\n/).filter(block => block.trim().length > 30);
    return trends.slice(0, 8).map(block => block.trim());
};

export default { buildPrompt, parseOutput };
