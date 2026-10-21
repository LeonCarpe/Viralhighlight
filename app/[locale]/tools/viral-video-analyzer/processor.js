// The model cannot open video_url, so the analysis is built from niche patterns.
// Output uses the tags ViralVideoAnalyzerResultsView parses (HOOK, STRUCTURE, DURATION, TIP).
// parseOutput returns [] when those sections are empty, so generate.ts fails and the credits are refunded.
export const buildPrompt = (input, locale, context) => {
    const { video_url, niche, platform = 'tiktok' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';

    const platformMechanics = {
        tiktok: 'TikTok: retention in the first seconds, loop cohesion, shares, caption keywords for search.',
        instagram: 'Instagram Reels: saves, DM shares, direct-to-camera opening in the first 2 seconds.',
        youtube: 'YouTube Shorts: retention spikes at value reveals, keyword relevance in the first words of the transcript.',
    };

    return `${lang} You are a viral content analyst.

ANALYSIS REQUEST:
Video URL: ${video_url || 'not provided'}
Platform: ${platform.toUpperCase()}
Niche: ${niche || 'general'}

You cannot open the URL. Base the breakdown on what works in this niche and platform, and say in [HOOK] that the analysis is niche-based and not a review of this specific video.
${context ? `\nREFERENCE DATA (primary evidence):\n${context}\n` : ''}
PLATFORM MECHANICS: ${platformMechanics[platform] || platformMechanics.tiktok}

Return EXACTLY these tagged sections and nothing else:

[HOOK]<the hook pattern that works in this niche, with an example line, and why it stops the scroll>[/HOOK]
[STRUCTURE]<second-by-second structure: hook 0-3s, tension 3-15s, value 15-45s, retention spike, CTA>[/STRUCTURE]
[DURATION]<recommended length and why>[/DURATION]
[TIP]<short title>|<specific tip>[/TIP]
[TIP]<short title>|<specific tip>[/TIP]
[TIP]<short title>|<specific tip>[/TIP]

Rules:
- Do not invent view counts, follower counts or quotes from real accounts.
- Do not use the pipe character "|" inside the HOOK, STRUCTURE or DURATION text.`;
};

export const parseOutput = output => {
    const hasSection = tag => new RegExp(`\\[${tag}\\][\\s\\S]*?\\S[\\s\\S]*?\\[\\/${tag}\\]`, 'i').test(output);
    if (!hasSection('HOOK') || !hasSection('STRUCTURE')) return [];
    return [output.trim()];
};

export default { buildPrompt, parseOutput };
