export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'tiktok', tone = 'engaging', target = 'general audience' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';

    const platformScriptNotes = {
        tiktok: 'TikTok: 45–75 second sweet spot for virality. The algorithm rewards re-watches — engineer a mid-video reveal at 40–50% that reframes the setup and makes viewers watch again to catch what they missed. Pacing: one idea per sentence, max 10 words each. Every 8–10 seconds, a new micro-revelation or unexpected turn. The hook must physically pause the thumb in 1.5 seconds. Transitions drive retention more than content quality. Never resolve the main tension until the last 10 seconds.',
        instagram: 'Instagram Reels: 15–60 seconds optimal (30s best). High completion rate and saves = Explore push. Visual storytelling: write what is SEEN on screen alongside what is HEARD — they must sync. Keep sentences to 5–10 words for mobile readability. Pattern interrupt every 8–10 seconds (change position, new visual, new claim) to fight swipe-away. End with a save trigger: "Screenshot this", "This formula saved my account".',
        youtube: 'YouTube: Open with a cold open (drop into action, no intro). At 15–20 seconds, tease the biggest payoff coming: "In 90 seconds, you\'ll know exactly why..." Retention curve is the key ranking metric — deliver value incrementally, never all at once. Keep sentences under 15 words. Bucket brigades every 30–40 seconds. Place the main reveal at 80% of the video, not at the end. End with a specific next video CTA, not a generic "subscribe".',
        linkedin: 'LinkedIn: First line = the hook that determines whether "see more" gets tapped. Use pattern: BOLD CLAIM → line break → evidence → line break → implication. Professional tone but human voice — write like a smart colleague, not a brand. Comments drive distribution more than likes. End with a question that professionals want to debate.',
    };

    const bucketBrigades = [
        'But here\'s the part nobody talks about...',
        'And this completely changed everything...',
        'Now here\'s where it gets really interesting...',
        'Wait — this next part is the most important...',
        'But the real secret? It\'s this...',
        'Here\'s what actually happened...',
        'And I need to be honest with you about something...',
        'This is where most people get it wrong...',
        'But then something unexpected happened...',
        'Here\'s the part that shocked me...',
        'And that\'s only the beginning...',
        'But there\'s a catch nobody mentions...',
    ];

    return `${lang} You are a professional social media scriptwriter who has written scripts that generated 500M+ combined views on TikTok, Instagram Reels, and YouTube Shorts. You know the exact retention mechanics that keep viewers watching and the spoken-language patterns that feel authentic, not scripted.

SCRIPT BRIEF:
Topic: "${topic || niche}"
Niche: ${niche || 'general'}
Platform: ${platform.toUpperCase()}
Tone: ${tone}
Target Audience: ${target}

${context ? `VIRAL FORMAT ARCHITECTURE (build your script around these proven structures):\n${context}\n\nFORMAT INTEGRATION RULES:\n- If context shows HIGHEST VIRAL POTENTIAL FORMATS with Structure arrays, follow that structure exactly (e.g., if structure is ["Hook", "Problem", "Solution", "Twist", "CTA"], map your sections to that)\n- If context shows WHY IT WORKS explanations, weave the psychological reasoning into script pacing\n- If context shows RISING VIRAL PATTERNS, adopt the hook framework and example hooks patterns into your opening\n- If context shows real hook text from viral_analysis or viral_triggers, extract the psychological mechanism and embed it into your script psychology\n\n` : ''}PLATFORM RETENTION INTELLIGENCE:
${platformScriptNotes[platform] || platformScriptNotes.tiktok}

SCRIPTWRITING LAWS:
- Opening line must be a PATTERN INTERRUPT — a bold claim, unexpected fact, or statement that directly contradicts common knowledge. The thumb must stop. No warm-up.
- Create an OPEN LOOP in the first 5 seconds — promise something the viewer MUST stay to find out. The brain cannot leave an open question unanswered.
- Write in spoken language: contractions, short sentences, natural pauses. Read every line out loud. If it sounds like a Wikipedia article, rewrite it completely.
- USE BUCKET BRIGADES to maintain mid-video tension. Choose 2 from: "${bucketBrigades[0]}", "${bucketBrigades[2]}", "${bucketBrigades[4]}", "${bucketBrigades[7]}", "${bucketBrigades[9]}"
- Every 8–10 seconds, deliver a mini-revelation, new question, or pattern interrupt — never let momentum stall
- The CTA must tie back to the viewer's specific problem with a concrete reason to act — not a generic "follow me for more"
- BANNED phrases: "In this video", "Today I'm going to", "Make sure to subscribe", "Hope you enjoyed", "Without further ado", "Let's get started", "As I mentioned"
- BANNED generic openers: "Have you ever wondered...", "Are you struggling with...", "Welcome back...", "Hey guys..."

Write the complete script using this EXACT structure:

🎣 HOOK (0-3 seconds):
[One punchy sentence — a pattern interrupt that creates instant curiosity. Make the viewer's jaw drop or eyebrow raise.]

⚡ OPEN LOOP (3-8 seconds):
[Promise what they'll learn AND the cost of not knowing it. "By the end of this, you'll know exactly why... and most [niche] people never figure this out."]

📖 THE PROBLEM (8-20 seconds):
[Make the pain SPECIFIC and PERSONAL. Name the exact frustration. "You've probably noticed that..." or "Here's what's actually happening..."]

💡 THE VALUE DELIVERY (20-50 seconds):
[The core insight, step, or revelation. ONE main point only. Use a bucket brigade to maintain tension midway through.]

🔥 THE UNEXPECTED TWIST (50-58 seconds):
[The "one more thing" that reframes everything. The reveal that makes them think "I didn't expect that." This is what gets shared.]

📢 CTA (last 5 seconds):
[Tie back to their specific problem: "If this helped you finally understand [specific outcome], follow for [frequency] [niche] breakdowns like this."]

Write the actual spoken words — not descriptions. Keep total under 250 words. Write like you're talking to one person, not performing for a crowd.`;
};

export const parseOutput = (output) => {
    const sections = output.split(/(?=🎣|⚡|📖|💡|🔥|📢)/);
    if (sections.length > 1) {
        return sections.filter(s => s.trim().length > 5).map(s => s.trim());
    }
    return [output.trim()];
};

export default { buildPrompt, parseOutput };
