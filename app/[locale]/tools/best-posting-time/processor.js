import { LOCALE_ENGLISH_NAMES } from '../../../../lib/i18n/locales';
import { weightedLength } from '../../../../lib/tools/text-length';
export const buildPrompt = (input, locale, context) => {
    const lang = `Write everything in ${LOCALE_ENGLISH_NAMES[locale] ?? 'English'}.`;
    const { niche, platform = 'instagram', location = 'Global' } = input;

    // Day names stay in English: the results view parses and localizes them
    const dayNames = 'Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday';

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

Consider: audience daily routine, when they specifically open ${platform.toUpperCase()}, and the algorithm engagement windows.

Output EXACTLY 7 lines, one per optimal time slot, in this format:
DayName|HH:MM|Brief reason this specific time works for the ${niche} niche audience

Rules:
- DayName must be one of (always in English): ${dayNames}
- HH:MM must be 24-hour format (e.g. 07:30, 19:00)
- Reason should be 1 sentence specific to this niche and platform
- Output ONLY the 7 lines — no intro text, no headers, no extra explanation`;
};

export const parseOutput = (raw) => {
    const allDays = [
        'Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday',
        'Lunes','Martes','Miércoles','Miercoles','Jueves','Viernes','Sábado','Sabado','Domingo'
    ];
    return raw.split('\n')
        .map(l => l.trim())
        .filter(l => {
            const parts = l.split('|');
            return weightedLength(parts) >= 3 && allDays.some(d => l.startsWith(d));
        });
};

export default { buildPrompt, parseOutput };
