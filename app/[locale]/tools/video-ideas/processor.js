export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'tiktok', tone = 'entertaining', target = 'general audience' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';

    const platformIdeaRules = {
        tiktok: 'TikTok: Must be filmable in under 60 seconds with a phone. Hook must stop the scroll in 1.5 seconds. Ideas that use a trending audio format get 3x the organic push. Duet-able or Stitch-able concepts double distribution potential. Comment bait (asks for a simple 1-word response) drives algorithmic amplification.',
        instagram: 'Instagram: Reels under 30 seconds get prioritized in Explore. Educational concepts that get saved outperform pure entertainment algorithmically. Ideas with a strong "save this" reason (reference, checklist, formula) drive the Explore algorithm more than raw view count.',
        youtube: 'YouTube: Titles must achieve 4%+ CTR. Videos 8–15 minutes score best on watch time. Topics with search intent (someone is actively looking for this answer) build long-term channel equity. Shorts (60s): hook in 3s, peak tension at 20s, CTA at 50s. Thumbnail-first thinking — can the concept be communicated in a single dramatic image?',
    };

    return `${lang} You are a viral content strategist who has generated over 500 million views for creators across TikTok, Instagram, and YouTube. You know exactly which video formats, angles, and psychological triggers produce viral results in any niche — and more importantly, which ideas have been done to death.

CONTENT BRIEF:
Topic: "${topic || niche}"
Niche: ${niche || 'general'}
Platform: ${platform.toUpperCase()}
Tone: ${tone}
Target Audience: ${target}

${context ? `CONTEXT — LIVE VIRAL INTELLIGENCE (MUST leverage these):\n${context}\n\nFORMAT & ANGLE STRATEGY:\n- If context shows HIGHEST VIRAL POTENTIAL FORMATS, prioritize ideas using those formats first\n- If context shows RISING VIRAL PATTERNS, build ideas around those patterns even if they weren't in your default list\n- If context shows HIGH-ENGAGEMENT CONTENT ANGLES, ensure 3–4 ideas explicitly target those angles\n- If context shows PREVIOUS APPROVED IDEAS, match their specificity, emotional intensity, and niche vocabulary\n\n` : ''}PLATFORM REQUIREMENTS:
${platformIdeaRules[platform] || platformIdeaRules.tiktok}

IDEA QUALITY FILTER — compare every idea against this standard:
REJECTED: "5 tips for better productivity" → generic, zero curiosity gap, done 10,000 times
APPROVED: "The 5-minute morning habit replacing 2 hours of therapy (backed by neuroscience)" → specific angle, curiosity gap, concrete outcome, novel framing

APPROVED ideas have: (1) a specific angle nobody has taken, (2) a curiosity gap that forces the watch, (3) a concrete desired outcome for a specific person.

VIRAL FORMATS — use each at most once, vary across all 8 ideas:
• THE MYTH BUSTER — Destroy a widely believed false assumption with evidence
• THE 30-DAY EXPERIMENT — Personal transformation or test with documented results
• POV STORYTELLING — Drop viewer inside a hyper-relatable scenario they've lived
• THE TUTORIAL TRAP — Start with the solution, reveal a hidden complication that deepens it
• RANK & REACT — Rate/rank niche things with genuinely controversial or counterintuitive takes
• THE HONEST COMPARISON — Two approaches head-to-head with a non-obvious conclusion
• THE SECRET INSIDER — Knowledge only practitioners with deep experience possess
• THE MISTAKES BREAKDOWN — Specific costly errors with before/after evidence
• THE CONFESSION — "I was wrong about X for years — here's what I actually learned"
• THE PREDICTION — Bold specific forecast about where the niche is heading in 6–12 months
• THE PATTERN REVEAL — Analyzing multiple examples to surface a hidden formula
• THE RECREATION — "I copied the exact strategy of [top creator] for 30 days — here's what happened"

ANTI-GENERIC RULES:
- Every idea must be EXECUTABLE today by a solo creator with a phone — no production budget required
- Every hook must reference a SPECIFIC outcome, number, or timeframe — vague benefits get scrolled past
- No two ideas can use the same psychological trigger (curiosity, fear, FOMO, identity, transformation, envy, humor, social proof)
- Frame for beginners/intermediate level — they get far more views than "advanced" content

Generate exactly 8 video ideas. Use this EXACT format for each, separated by a blank line:

IDEA [N]: [Specific, scroll-stopping title — exact words a viewer would search or respond to emotionally]
Format: [Which viral format]
Hook (first spoken sentence): [The exact opening line spoken on camera — 8–15 words, must stop the scroll]
Core Value: [The single most valuable thing the viewer learns, feels, or experiences]
Viral Angle: [The specific psychological trigger that makes this spread — and WHY it works for this niche]
Who It's For: [The exact person this video reaches — their situation, frustration, or goal in one sentence]`;
};

export const parseOutput = (output) => {
    // Primary: split on "IDEA N:" markers (robust regardless of blank lines)
    const byMarker = output.split(/(?=IDEA\s+\d+\s*:)/i).filter(b => b.trim().length > 20);
    if (byMarker.length >= 3) {
        return byMarker.slice(0, 8).map(b => b.trim());
    }
    // Fallback: original blank-line split
    const byBlankLine = output.split(/\n\s*\n/).filter(b => b.trim().length > 20);
    return byBlankLine.slice(0, 8).map(b => b.trim());
};

export default { buildPrompt, parseOutput };
