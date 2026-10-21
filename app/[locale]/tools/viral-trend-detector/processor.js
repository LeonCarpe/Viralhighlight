export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'tiktok' } = input;
    const analysisMonth = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(new Date());
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';

    return `${lang} You are a viral content trend intelligence expert covering TikTok, Instagram, and YouTube. Do not claim to have monitored any particular number of accounts or posts. You identify trends at their early stage before they peak and provide actionable playbooks to capitalize on them.

TREND ANALYSIS REQUEST:
Niche: ${niche || topic || 'general'}
Platform: ${platform.toUpperCase()}
Analysis date: ${analysisMonth}

${context ? `LIVE VIRAL REFERENCE DATA (use to identify pattern signals):\n${context}\n\n` : ''}TREND LIFECYCLE STAGES:
- EMERGING (0-2% adoption): Maximum opportunity. Early movers get 3-10x typical views. virality: 9 or 10
- EXPLODING (3-10% adoption): Still high opportunity but closing fast. virality: 7 or 8
- NEAR PEAK (10-25% adoption): 2-5 day window before oversaturation. virality: 6 or 7
- ESTABLISHED (25%+): Table stakes, must differentiate. virality: 4 or 5
- DECLINING: View counts dropping week-over-week. virality: 2 or 3

Identify 8 specific trends for the ${niche || topic || 'general'} niche on ${platform.toUpperCase()}. For EACH trend output EXACTLY this block format, separated by a blank line between trends:

title: <specific trend name precise enough that a creator could identify it in the wild>
type: <video_idea or hashtag or format>
hashtags: <3-5 relevant hashtags starting with #>
virality: <number from 1-10 based on lifecycle stage above>
why: <one sentence explaining the psychological or cultural mechanism making this trend work right now>

Return exactly 8 trends. No intro text, no headers, just the 8 blocks separated by blank lines. Order from highest virality to lowest.`;
};

export const parseOutput = (output) => {
    const trends = output.split(/\n\s*\n/).filter(block => block.trim().length > 30);
    return trends.slice(0, 8).map(block => block.trim());
};

export default { buildPrompt, parseOutput };
