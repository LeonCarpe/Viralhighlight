import { LOCALE_ENGLISH_NAMES } from '../../../../lib/i18n/locales';
import { closeTags } from '../../../../lib/tools/tagged-output';
// The route checks video_url is a public TikTok/YouTube video and passes its title and author.
// The model sees only that metadata, so the analysis is built from it and niche patterns.
// Output uses the tags ViralVideoAnalyzerResultsView parses (HOOK, STRUCTURE, DURATION, TIP).
// parseOutput returns [] when those sections are empty, so generate.ts fails and the credits are refunded.
export const buildPrompt = (input, locale, context) => {
    const { video_url, video_title, video_author, niche, platform = 'tiktok' } = input
    const lang = `Write everything in ${LOCALE_ENGLISH_NAMES[locale] ?? 'English'}.`;

    const platformMechanics = {
        tiktok: 'TikTok: retention in the first seconds, loop cohesion, shares, caption keywords for search.',
        instagram: 'Instagram Reels: saves, DM shares, direct-to-camera opening in the first 2 seconds.',
        youtube:
            'YouTube Shorts: retention spikes at value reveals, keyword relevance in the first words of the transcript.',
    }

    return `${lang} You are a viral content analyst.

ANALYSIS REQUEST:
Video URL: ${video_url}
Video title: ${video_title || 'unknown'}
Video author: ${video_author || 'unknown'}
Platform: ${platform.toUpperCase()}
Niche: ${niche || 'general'}

You have only the title and author, not the video. Do not describe what happens in this video (no moves, scenes, timings or quotes from it). Write STRUCTURE as a generic template for this niche and say so in [HOOK].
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
- Do not use the pipe character "|" inside the HOOK, STRUCTURE or DURATION text.`
}

export const parseOutput = output => {
    const normalized = closeTags(output, ['HOOK', 'STRUCTURE', 'DURATION', 'TIP'])
    const hasSection = tag => new RegExp(`\\[${tag}\\]\\S[\\s\\S]*?\\[\\/${tag}\\]`, 'i').test(normalized)
    if (!hasSection('HOOK') || !hasSection('STRUCTURE')) return []
    return [normalized]
}

export default { buildPrompt, parseOutput }
