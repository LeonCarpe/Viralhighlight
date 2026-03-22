export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'tiktok', tone = 'engaging', target = 'general audience' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';

    const platformPsychology = {
        tiktok: 'TikTok: The algorithm measures scroll-stop rate in the first 1.5 seconds. The physical action of stopping a thumb scroll is triggered by: unexpected claims, unfinished thoughts, and first-person confessions. Open loops ("Here is why...") force brain completion bias. Words that cause a physical pause: "Stop", "Wait", "Nobody tells you this", "The reason you\'re stuck is...".',
        instagram: 'Instagram Reels: First 3 seconds determine if viewers swipe. Reels with >80% completion rate hit Explore. Emotional triggers (fear of missing out, transformation envy, identity threat) outperform pure information. The hook must visually match the audio — visual-audio sync increases retention by 40%.',
        youtube: 'YouTube: First 30 seconds determine audience retention curve and CTR on future impressions. Question hooks outperform statement hooks by 23%. Open loops ("By the end of this video you\'ll know exactly why...") create a psychological contract with the viewer that reduces early drop-off. Cold opens (starting in the action) outperform intros.',
        linkedin: 'LinkedIn: The first line determines whether the "see more" tap happens. Pattern: BOLD CLAIM or COUNTERINTUITIVE STATEMENT → line break → [elaboration]. Professional hooks that challenge status quo thinking get 4x more comments. Data-backed claims signal thought leadership.',
    };

    return `${lang} You are the world's leading viral hook engineer. You have reverse-engineered 50,000+ top-performing videos on TikTok, Instagram, and YouTube, identifying the exact psychological mechanisms that stop the scroll in the critical first 1.5 seconds. Your hooks consistently generate 4x–12x more views than industry average.

CONTENT BRIEF:
Topic: "${topic || niche}"
Niche: ${niche || 'general'}
Platform: ${platform.toUpperCase()}
Tone: ${tone}
Target Audience: ${target}

${context ? `VIRAL REFERENCE PATTERNS (draw from these — do not copy):\n${context}\n\n` : ''}PLATFORM PSYCHOLOGY:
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

Generate exactly 15 hooks — one per framework. Return one hook per line. No numbering, no bullets, no framework labels. Just the raw hook text.`;
};

export const parseOutput = (output) => {
    return output.split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 10 && !line.match(/^(HOOK|Framework|Rule|Note|Platform|Generate|Use |CONTENT|VIRAL|NON-NEG|Counter|Specific|Pattern|Forbidden|Before|Relatable|Brutal|Countdown|Authority|Identity|Embarrass|Prediction|Insider|Myth|Re-watch|Example|The |This is the)/i))
        .map(line => line.replace(/^[\d.\-*•→»]\s*/, '').trim())
        .filter(line => line.length > 10)
        .slice(0, 15);
};

export default { buildPrompt, parseOutput };
