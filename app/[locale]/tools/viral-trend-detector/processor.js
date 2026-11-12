import { LOCALE_ENGLISH_NAMES } from '../../../../lib/i18n/locales';
import { weightedLength } from '../../../../lib/tools/text-length';
// Ideas are built only from the context: recent viral posts from our database (when there are enough) and dated
// trend signals curated from public trend trackers (lib/data/current_trends.json).
// No live trend data, lifecycle stages or scores are produced, because nothing in the input measures them.
export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'tiktok' } = input
    const lang = `Write everything in ${LOCALE_ENGLISH_NAMES[locale] ?? 'English'}.`;

    return `${lang} You generate content format and hook ideas for creators, grounded only in the reference data below.

NICHE: ${niche || topic || 'general'}
PLATFORM: ${platform.toUpperCase()}

REFERENCE DATA (recent viral posts from our database and dated trend signals from public trend trackers):
${context || 'none'}

RULES:
- Base every idea on an item of the reference data (a post or a trend signal). Name that item in the source field.
- Only call something trending, rising or current if the reference data says so, and keep its stage and date as given.
- Do not give scores, percentages, view counts or statistics that are not in the reference data.
- Return as many blocks as the reference data supports, up to 8. Fewer is better than invented ones.

For EACH idea output EXACTLY this block format, with a blank line between blocks:

title: <a specific video idea or hashtag or format a creator could make>
type: <video_idea or hashtag or format>
hashtags: <3-5 relevant hashtags starting with #>
source: <the reference item this idea is based on, in a few words>
why: <one sentence on why this works, based on the reference item>

No intro text, no headers, only the blocks.`
}

export const parseOutput = output => {
    const trends = output.split(/\n\s*\n/).filter(block => weightedLength(block.trim()) > 30)
    return trends.slice(0, 8).map(block => block.trim())
}

export default { buildPrompt, parseOutput }
