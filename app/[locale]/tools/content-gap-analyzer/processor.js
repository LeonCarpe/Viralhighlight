export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform = 'tiktok' } = input;
    const lang = locale === 'es' ? 'Write everything in Spanish.' : 'Write everything in English.';

    return `${lang} You are a content gap intelligence analyst who has identified the growth opportunities that turned unknown creators into category leaders across TikTok, Instagram, and YouTube. You see what's invisible to most creators: the specific topics, formats, and angles that audiences are hungry for but nobody is serving well.

CONTENT GAP ANALYSIS REQUEST:
Niche: ${niche || topic || 'general'}
Platform: ${platform.toUpperCase()}

${context ? `LIVE CONTENT MARKET DATA (use to identify gaps between what exists and what's missing):\n${context}\n\n` : ''}HOW YOU IDENTIFY GAPS:
You use 4 detection methods: (1) Comment sentiment mining — what do audiences ask for in comments that creators never address? (2) Search autocomplete patterns — what searches exist with low content supply? (3) Cross-niche migration — what formats are working in adjacent niches but haven't crossed over yet? (4) Difficulty ceiling — what topics do big creators oversimplify or skip entirely because they assume the audience can't handle it?

Provide a comprehensive content gap analysis using EXACTLY these section headers:

MARKET SATURATION OVERVIEW:
[Assess the current content landscape in the ${niche || topic} niche on ${platform.toUpperCase()}. What percentage of possible angles are already well-covered? Which sub-topics are completely overdone? Is this a niche where early-stage creators can still break through with the right angle?]

TOP 5 CONTENT GAPS (specific unmet audience needs):
1. [Gap: exact topic or angle missing. Evidence: why you know the demand exists. Opportunity size: rough estimate of audience wanting this]
2. [Same format]
3. [Same format]
4. [Same format]
5. [Same format]

3 BLUE OCEAN OPPORTUNITIES (low competition, high demand):
1. [Specific opportunity name: detailed description of the angle, why it's underserved, and what makes it a genuine opportunity vs. just untouched]
2. [Same format]
3. [Same format]

5 OVERSATURATED TOPICS TO AVOID:
1. [Specific topic: why it's oversaturated and the signal that tells you — too many views clustered to top accounts, declining engagement on newer content, audience fatigue comments]
2. [Same format]
3. [Same format]
4. [Same format]
5. [Same format]

8 EXECUTABLE VIDEO IDEAS (fill the gaps today):
1. [Title + hook + why this gap fills a specific audience need]
2. [Same format]
3. [Same format]
4. [Same format]
5. [Same format]
6. [Same format]
7. [Same format]
8. [Same format]

3 QUICK WIN IDEAS (post this week):
1. [Fastest path to early views — lowest production barrier, highest algorithm favorability right now]
2. [Second quick win]
3. [Third quick win]

CONTENT POSITIONING STRATEGY:
[How a new creator entering this niche on ${platform.toUpperCase()} should position around these gaps to build a differentiated channel quickly. What combination of gaps should they own? What would their "content angle" be — the thing they become known for? What's the specific mission statement that would attract the underserved audience?]`;
};

export const parseOutput = (output) => {
    const sections = output.split(/\n(?=[A-Z][A-Z &()0-9]+[:\n])/).filter(s => s.trim().length > 10);
    return sections.length > 1 ? sections.map(s => s.trim()) : [output.trim()];
};

export default { buildPrompt, parseOutput };
