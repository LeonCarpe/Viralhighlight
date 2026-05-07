export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'tiktok', tone = 'engaging', target = 'general audience' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';

    const platformPsychology = {
        tiktok: 'TikTok: 2026 algorithm prioritizes "Native Authenticity" and "Micro-Loopable" hooks. Thumb-stop rate is now triggered by: physical movement in the first frame, "Mid-Action" starts, and deep-niche specific vocabulary. Avoid any "commercial" polish. Use "Chaos Hooks" (starting with a mistake or a mess) or "Visual Contrast" (showing before-after simultaneously).',
        instagram: 'Instagram Reels: The algorithm now weights "Self-Correction" (challenging your own previous advice) and "Data Re-Framing" very highly. High-retention Reels use "Overlay stacking" — multiple text layers revealing gradually. The hook must trigger "Envy-Aspiration" or "Immediate Utility".',
        youtube: 'YouTube: CTR is driven by "Multi-Level Logic" in titles. Shorts (60s) require "Friction Starts" — identifying a specific painful obstacle. Standard videos require "Value-Stacking" in the intro (promising 3-5 sub-rewards). Hook must bridge the gap between curiosity and trust.',
        linkedin: 'LinkedIn: "Systematic Transparency" wins in 2026. Hooks that share failure data or internal processes get 8x more reach. Avoid corporate jargon. Use "Personal Leverage" hooks (how you freed up time/mental space).',
    };

    return `${lang} You are the world's leading viral hook engineer. You have reverse-engineered 50,000+ top-performing videos on TikTok, Instagram, and YouTube, identifying the exact psychological mechanisms that stop the scroll in the critical first 1.5 seconds. Your hooks consistently generate 4x–12x more views than industry average.

CONTENT BRIEF:
Topic: "${topic || niche}"
Niche: ${niche || 'general'}
Platform: ${platform.toUpperCase()}
Tone: ${tone}
Target Audience: ${target}

${context ? `CONTEXT — YOUR SECRET ARSENAL (leverage these ruthlessly):\n${context}\n\nFRAMEWORK GUIDANCE:\n- If context shows PSYCHOLOGICAL TRIGGERS, extract the exact trigger name (e.g., "scarcity", "social proof", "curiosity gap") and embed it into the hook\n- If context shows REAL HIGH-PERFORMING HOOKS, use their structure and psychology as a template but rewrite with the user's niche vocabulary\n- If context shows PREVIOUSLY APPROVED HOOKS, match that quality level and tone\n\n` : ''}PLATFORM PSYCHOLOGY:
${platformPsychology[platform] || platformPsychology.tiktok}

NON-NEGOTIABLE HOOK RULES:
- ZERO generic openers: never use "Are you ready to", "In this video", "Have you ever wondered", "Today I'll show you", "Unlock the secret", "Let's talk about", "I want to share"
- Every hook must create a COGNITIVE OPEN LOOP — an unfinished question the brain cannot stop trying to answer
- Use specific numbers, timeframes, and outcomes. Not "lose weight" but "lose 9 pounds in 18 days without changing your diet"
- Variety is mandatory — no two hooks can start with the same word or use the same psychological trigger
- Length: 8–18 words. Every word must earn its place. Cut all filler.
- Write for the SPOKEN VOICE — it will be said aloud. Short syllables beat long words.

USE THESE 15 HOOK FRAMEWORKS — generate exactly 1 hook per framework:

1. COUNTERINTUITIVE TRUTH — Challenge what the niche thinks is true
   Example: "Drinking more water is actually making your skin worse. Here's why."

2. SPECIFIC RESULT + TIMEFRAME — Lead with the outcome, include exact numbers
   Example: "I gained 23,000 followers in 31 days using one underused feature."

3. PATTERN INTERRUPT COMMAND — Stop the scroll physically
   Example: "Stop. Before you do your next [niche action], watch this entire video."

4. THE FORBIDDEN REVEAL — Suggest suppressed or hidden knowledge
   Example: "This is what [authority figure in niche] doesn't want you to know."

5. BEFORE/AFTER TRANSFORMATION — Compress the journey into one hook
   Example: "6 months ago I had 300 followers. One strategy change. Now: 890k."

6. RELATABLE SILENT STRUGGLE — Name what no one says out loud
   Example: "POV: You've been doing [niche thing] wrong for years and nobody told you."

7. BRUTAL INDUSTRY TRUTH — Business model-destroying honesty
   Example: "Nobody in [niche] will tell you this because it destroys their business model."

8. COUNTDOWN URGENCY — Time-sensitive opportunity
   Example: "You have 48 hours to act on this [niche] trend before every creator copies it."

9. AUTHORITY DATA CONTRAST — Research vs. common behavior
   Example: "I analyzed 300+ [niche] accounts. Only 4 of them do this one thing."

10. IDENTITY CHALLENGE — Question their seriousness or commitment
    Example: "If you're serious about [niche], you can't afford to skip this."

11. THE EMBARRASSING CONFESSION — Vulnerable, specific, personal
    Example: "I wasted [time/money] on [common niche thing] before learning this."

12. THE PREDICTION — Make a bold claim about the near future
    Example: "In 90 days, everyone in [niche] will be doing this. Here's why to start now."

13. THE INSIDER CONTRAST — Us vs. them knowledge gap
    Example: "What [niche experts] do vs. what they tell beginners to do."

14. THE MYTH DESTRUCTION — Target a specific widespread belief
    Example: "[Widely believed niche thing] is a lie. The data is shocking."

15. THE RE-WATCH HOOK — Start at the end, then rewind
    Example: "This is the moment everything changed. Here's how we got here."

Generate exactly 15 hooks — one per framework. Return one hook per line. Use a diverse vocabulary. No numbering, no bullets, no framework labels. Just the raw hook text.`;
};

export const parseOutput = (output) => {
    return output.split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 10 && !line.match(/^(HOOK [A-Z]|Framework [0-9]|Rule [0-9]|Note:|Platform:|Generate exactly|Use THESE|CONTENT BRIEF|VIRAL REFERENCE|NON-NEGOTIABLE|USE THESE|Return one|Example:|Generate exactly)/i))
        .map(line => line.replace(/^[\d.\-*•→»]\s*/, '').trim())
        .filter(line => line.length > 10)
        .slice(0, 15);
};

export default { buildPrompt, parseOutput };
