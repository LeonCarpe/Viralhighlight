export const buildPrompt = (input, locale, context) => {
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';
    const { niche, platform = 'instagram', location = 'Global' } = input;

    const platformAlgorithmNotes = {
        tiktok: 'TikTok distributes content globally over 48-72 hours but the first 1-2 hours of engagement velocity determines if it gets pushed. The algorithm doesn\'t rely on follower timezone as heavily — peak posting times are 6-10am, 12-3pm, and 7-11pm (audience\'s local time). Tuesday-Thursday see highest FYP push rates.',
        instagram: 'Instagram Reels algorithm measures engagement rate in the first 30 minutes. The window matters more than volume. Peak times: 7-9am (morning commute), 12-2pm (lunch), 7-10pm (prime time). Wednesday and Friday show the highest organic reach. Stories get max views at 8-9am and 9-11pm.',
        youtube: 'YouTube distributes videos over days and weeks — the timing matters less than the first 24h CTR and watch time. Best upload windows: Thursday/Friday 2-4pm (viewers binge over weekend). Shorts peak: 7-9am, 12-2pm, 8-10pm. YouTube Search is evergreen — post consistently over viral timing.',
    };

    const algoNote = platformAlgorithmNotes[platform] || platformAlgorithmNotes.instagram;

    return `${lang} You are a social media algorithm and publishing optimization expert who has analyzed the timing data of 100,000+ posts across TikTok, Instagram, and YouTube. You know exactly when different niches see peak audience activity and which time windows trigger algorithmic distribution boosts.

ANALYSIS REQUEST:
- Platform: ${platform.toUpperCase()}
- Content Niche: ${niche}
- Target Location/Timezone: ${location}

${context ? `VIRAL TIMING DATA FROM SIMILAR CONTENT:\n${context}\n\n` : ''}PLATFORM ALGORITHM CONTEXT:
${algoNote}

Create a comprehensive posting time strategy using EXACTLY these sections:

WEEKLY OPTIMAL SCHEDULE:
[For each day of the week, give a specific recommended posting time (e.g., "Tuesday — 7:30pm local time") with a 1-line reason why this day/time works for the ${niche} niche on ${platform.toUpperCase()}. Mark the top 3 highest-priority slots with ★.]

NICHE-SPECIFIC AUDIENCE BEHAVIOR:
[When does the ${niche} audience specifically tend to be online? Consider their daily routine — are they students, professionals, stay-at-home, fitness morning people, evening scrollers? What triggers them to open ${platform.toUpperCase()} at specific times?]

ALGORITHM TIMING WINDOWS:
[Explain the specific engagement window that determines algorithmic push on ${platform.toUpperCase()}. How long does a creator have to accumulate enough engagement before the algorithm promotes or suppresses the post? What ER threshold must be hit in that window?]

CONTENT TYPE TIMING BREAKDOWN:
[Different content types perform at different times. Break down: educational content (when does it peak?), entertainment (when?), trending/reactive content (when to post for maximum velocity?), long-form (best day?). Customize specifically for ${niche}.]

3 TIMING EXPERIMENTS TO RUN THIS MONTH:
1. [Specific A/B timing test to identify YOUR personal optimal window]
2. [Second experiment]
3. [Third experiment with what metric to track]

TIMEZONE STRATEGY FOR ${location.toUpperCase()}:
[If posting globally, which primary timezone to optimize for and why. If ${location} is a specific region, give the exact clock times adjusted for that timezone, including when to avoid posting due to low activity periods.]`;
};

export const parseOutput = (raw) => {
    const sections = raw.split(/\n(?=[A-Z][A-Z &()★]+[:\n])/).filter(s => s.trim().length > 10);
    return sections.length > 1 ? sections.map(s => s.trim()) : raw.split('\n').filter(l => l.trim().length > 0);
};

export default { buildPrompt, parseOutput };
