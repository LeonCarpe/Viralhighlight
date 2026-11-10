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

2026 ALGORITHM INTELLIGENCE (apply all of this to your analysis):
- TikTok: View ER >3% in first hour triggers FYP distribution. Comment rate >0.5% = strong signal. Re-watches are the strongest quality signal — content that gets watched twice gets 5x distribution.
- Instagram: Reels with >80% watch completion reach non-followers. Saves are the highest-weighted signal (1 save ≈ 10 likes algorithmically). Shares to Stories amplify reach to the sharer's full audience. Comments with replies (not one-word responses) signal community health.
- YouTube: Average View Duration >60% unlocks suggested placement. Like rate >3% signals quality. Comments in first 24h determine algorithmic ranking for weeks.
- Universal: Comments are weighted 5–10x more than likes across every platform. Like/Comment ratio 10:1–20:1 = healthy engaged community. >50:1 = passive audience problem = algorithm suppression.
- Monetization gates: Brand deals start at 2%+ ER. Premium rates unlock at 4%+. Viral consistency metric (8%+) opens premium brand partnerships and platform creator funds.

Write this analysis report using EXACTLY these section headers:

ENGAGEMENT RATE REPORT:
[State the exact calculated ER%, the performance grade, and what it means for algorithm distribution. Compare directly to ${(platform || 'instagram').toUpperCase()} benchmarks for this follower size range. Be precise and direct — no softening language.]

WHAT YOUR NUMBERS REVEAL:
[Analyze the like/comment/share ratio breakdown. What does this ratio tell us about audience behavior — passive scrollers, active community, viral sharers? Identify the single biggest engagement signal problem. What is the ratio saying that most creators miss?]

ALGORITHM IMPACT RIGHT NOW:
[Based on these specific numbers, how is ${(platform || 'instagram').toUpperCase()} currently distributing this content? Is it pushing to new audiences or confined to existing followers? State the exact metric threshold that must be crossed to unlock the next distribution tier — be specific about the number.]

3 PRECISION FIXES (implement this week):
1. [The highest-leverage fix for the biggest ER weakness — name the exact tactic, not the category. Estimate the expected ER improvement.]
2. [The specific method to drive 3x more comments — exact question type, format, or prompt style that works for this platform right now]
3. [The specific content type or video ending format that triggers saves and shares on ${(platform || 'instagram').toUpperCase()} in 2026]

30-DAY GROWTH PLAN:
[A sequenced week-by-week plan to reach the next ER benchmark tier. Include: specific content types for week 1, engagement-driving tactics for week 2, format experiments for week 3, and what metrics to measure to confirm the plan is working. Calibrate to ${(platform || 'instagram').toUpperCase()} algorithm behavior.]`;
};

export const parseOutput = (raw) => {
    const sections = raw.split(/\n(?=[A-Z][A-Z ]+[:\n])/).filter(s => s.trim().length > 10);
    return weightedLength(sections) > 1 ? sections.map(s => s.trim()) : [raw.trim()];
};

export default { buildPrompt, parseOutput };
