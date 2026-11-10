import { LOCALE_ENGLISH_NAMES } from '../../../../lib/i18n/locales';
import { weightedLength } from '../../../../lib/tools/text-length';
// Ideas are built only from recent viral posts supplied in the context (the route refuses to run without them).
// No live trend data, lifecycle stages or scores are produced, because nothing in the input measures them.
export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'tiktok' } = input
    const lang = `Write everything in ${LOCALE_ENGLISH_NAMES[locale] ?? 'English'}.`;

    return `${lang} You generate content format and hook ideas for creators, grounded only in the reference posts below.

NICHE: ${niche || topic || 'general'}
PLATFORM: ${platform.toUpperCase()}

REFERENCE POSTS (recent viral posts from our database):
${context || 'none'}

RULES:
- Base every idea on a reference post. Name that post in the source field.
- Do not claim anything is trending, rising, exploding or current unless the reference data says so.
- Do not give scores, percentages, view counts or statistics that are not in the reference data.
- Return as many blocks as the reference data supports, up to 8. Fewer is better than invented ones.

For EACH idea output EXACTLY this block format, with a blank line between blocks:

title: <a specific video idea or hashtag or format a creator could make>
type: <video_idea or hashtag or format>
hashtags: <3-5 relevant hashtags starting with #>
source: <the reference post this idea is based on, in a few words>
why: <one sentence on why this worked in the reference post>

No intro text, no headers, only the blocks.`
}

export const parseOutput = output => {
    const trends = output.split(/\n\s*\n/).filter(block => weightedLength(block.trim()) > 30)
    return trends.slice(0, 8).map(block => block.trim())
}

export default { buildPrompt, parseOutput }
