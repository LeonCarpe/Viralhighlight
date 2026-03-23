export const buildPrompt = (input, locale, context) => {
    const lang = locale === 'es' ? 'Write everything in Spanish. Use English day names (Monday, Tuesday, etc.) for the day field only.' : 'Write everything in English.';
    const { niche, platform = 'instagram', location = 'Global' } = input;

    const platformNotes = {
        tiktok: 'TikTok: First 1-2 hours determine FYP push. Peak windows: 6-10am, 12-3pm, 7-11pm local time. Tuesday-Thursday see highest FYP push rates.',
        instagram: 'Instagram Reels: Engagement in first 30 minutes triggers algorithm. Peak: 7-9am, 12-2pm, 7-10pm. Wednesday and Friday show highest organic reach.',
        youtube: 'YouTube: Best upload windows for weekend binge: Thursday/Friday 2-4pm. Shorts peak: 7-9am, 12-2pm, 8-10pm.',
    };

    return `${lang} You are a social media publishing optimization expert who has analyzed the timing data of 100,000+ posts across all platforms.

ANALYSIS REQUEST:
Platform: ${platform.toUpperCase()}
Content Niche: ${niche}
Target Location: ${location}

${context ? `VIRAL TIMING DATA FROM SIMILAR CONTENT:\n${context}\n\n` : ''}PLATFORM ALGORITHM CONTEXT: ${platformNotes[platform] || platformNotes.instagram}

Identify the 7 best posting time slots for the ${niche} niche on ${platform.toUpperCase()} targeting ${location}.

Consider: audience daily routine (are they students, professionals, parents?), when they specifically open ${platform.toUpperCase()}, and the algorithm engagement windows that trigger distribution.

Output EXACTLY 7 lines, one per optimal time slot, in this format:
DayName|HH:MM|Brief reason this specific time works for the ${niche} niche audience

Example format:
Tuesday|19:30|Evening prime time when fitness audiences unwind and discover new content after work

Rules:
- DayName must be the full English day name (Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday)
- HH:MM must be 24-hour format (e.g. 07:30, 19:00)
- Reason should be 1 sentence specific to this niche and platform
- Output ONLY the 7 lines — no intro text, no headers, no extra explanation`;
};

export const parseOutput = (raw) => {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    return raw.split('\n')
        .map(l => l.trim())
        .filter(l => {
            const parts = l.split('|');
            return parts.length >= 3 && days.some(d => l.startsWith(d));
        });
};

export default { buildPrompt, parseOutput };
