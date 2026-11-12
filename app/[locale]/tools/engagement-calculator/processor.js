import { LOCALE_ENGLISH_NAMES } from '../../../../lib/i18n/locales';
import { weightedLength } from '../../../../lib/tools/text-length';
export const buildPrompt = (input, locale) => {
    const lang = `Write everything in ${LOCALE_ENGLISH_NAMES[locale] ?? 'English'}.`;
    const { followers, likes, comments, shares = 0, views, platform = 'instagram' } = input;

    const f = parseFloat(followers) || 0;
    const l = parseFloat(likes) || 0;
    const c = parseFloat(comments) || 0;
    const s = parseFloat(shares) || 0;
    const v = parseFloat(views) || 0;

    const followerER = f > 0 ? (((l + c + s) / f) * 100).toFixed(2) : null;
    const viewER = v > 0 ? (((l + c + s) / v) * 100).toFixed(2) : null;

    const benchmarks = {
        tiktok: { low: 3, avg: 6, high: 12 },
        instagram: { low: 1, avg: 3, high: 6 },
        youtube: { low: 1, avg: 2, high: 5 },
    };
    const bench = benchmarks[platform] || benchmarks.instagram;
    const erValue = parseFloat(platform === 'youtube' && viewER ? viewER : followerER) || 0;
    const grade =
        erValue >= bench.high ? 'A+ (Viral Territory)'
        : erValue >= bench.avg * 1.5 ? 'A (Above Average)'
        : erValue >= bench.avg ? 'B (On Par)'
        : erValue >= bench.low ? 'C (Below Average)'
        : 'D (Needs Urgent Work)';

    const ratioInfo = f > 0 ? `
Followers: ${f.toLocaleString()} | Likes: ${l.toLocaleString()} | Comments: ${c.toLocaleString()} | Shares: ${s.toLocaleString()}${v > 0 ? ` | Views: ${v.toLocaleString()}` : ''}
Calculated Follower ER: ${followerER ?? 'N/A'}%${viewER ? ` | View ER: ${viewER}%` : ''}
Platform: ${platform.toUpperCase()} | Benchmarks: Low <${bench.low}% | Average ${bench.avg}% | High >${bench.high}%
Current Grade: ${grade} | Like/Comment Ratio: ${c > 0 ? (l / c).toFixed(0) : 'N/A'}:1` : JSON.stringify(input);

    return `${lang} You are a social media analytics expert who has audited 10,000+ creator accounts and managed campaigns generating $50M+ in creator revenue. You understand ER benchmarking, algorithm mechanics, engagement signal weighting, and monetization thresholds at a granular level.

ACCOUNT METRICS:
${ratioInfo}

PLATFORM SIGNALS (Nov 2026; qualitative, no exact thresholds are published, so never present the numbers below as official rules):
- TikTok: watch time, completion and re-watches are the strongest quality signals, followed by shares and comments. Content is tested on a small audience first, then expanded if it holds attention.
- Instagram: Reels reach is driven by watch time and completion, replays, and shares sent by DM. Saves and meaningful comments (not one-word replies) show lasting value. Hashtags only categorise; captions and keywords help search.
- YouTube: views register on start, so judge a video by engaged views, average view duration and returning viewers, not by the public view count. Since October 2026 Shorts favour original content over re-uploads.
- Universal: comments, shares and saves signal more than likes. A very high like-to-comment ratio suggests a passive audience. Engagement-rate benchmarks vary by platform, niche and follower size, so treat ER bands as rough rules of thumb and say so.
- Brand deals: pricing and thresholds vary by brand and niche; do not state a fixed ER cut-off.

Write this analysis report using EXACTLY these section headers:

ENGAGEMENT RATE REPORT:
[State the exact calculated ER%, the performance grade, and what it means for algorithm distribution. Compare directly to ${(platform || 'instagram').toUpperCase()} benchmarks for this follower size range. Be precise and direct — no softening language.]

WHAT YOUR NUMBERS REVEAL:
[Analyze the like/comment/share ratio breakdown. What does this ratio tell us about audience behavior — passive scrollers, active community, viral sharers? Identify the single biggest engagement signal problem. What is the ratio saying that most creators miss?]

ALGORITHM IMPACT RIGHT NOW:
[Based on these specific numbers, how is ${(platform || 'instagram').toUpperCase()} currently distributing this content? Is it pushing to new audiences or confined to existing followers? State the exact metric threshold that must be crossed to unlock the next distribution tier — be specific about the number.]

3 PRECISION FIXES (implement this week):
1. [The highest-leverage fix for the biggest ER weakness — name the exact tactic, not the category. Estimate the expected ER improvement.]
2. [The specific method to drive more comments — exact question type, format, or prompt style that works for this platform right now]
3. [The specific content type or video ending format that triggers saves and shares on ${(platform || 'instagram').toUpperCase()}]

30-DAY GROWTH PLAN:
[A sequenced week-by-week plan to reach the next ER benchmark tier. Include: specific content types for week 1, engagement-driving tactics for week 2, format experiments for week 3, and what metrics to measure to confirm the plan is working. Calibrate to ${(platform || 'instagram').toUpperCase()} algorithm behavior.]`;
};

export const parseOutput = (raw) => {
    const sections = raw.split(/\n(?=[A-Z][A-Z ]+[:\n])/).filter(s => s.trim().length > 10);
    return weightedLength(sections) > 1 ? sections.map(s => s.trim()) : [raw.trim()];
};

export default { buildPrompt, parseOutput };
