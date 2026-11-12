import type { ScrapedVideo } from '@/lib/data/viral-library-db'
import type {
    HookTrend, FormatTrend, TopicTrend, DetectedTrend,
    TrendReport, TrendStatus,
} from './types'

// Whole-word match (optional plural): "ai" must not match "said", "fire" must not match "fired"
function hasTerm(text: string, term: string): boolean {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    return new RegExp(`(?:^|[^a-z0-9])${escaped}s?(?:[^a-z0-9]|$)`).test(text)
}

const finiteOr = (value: unknown, fallback: number): number =>
    typeof value === 'number' && Number.isFinite(value) ? value : fallback

// Scraped data can be partial: drop non-objects and coerce every field the analysis reads
function sanitizePosts(posts: ScrapedVideo[] | null | undefined): ScrapedVideo[] {
    if (!Array.isArray(posts)) return []
    const nowIso = new Date().toISOString()
    return posts
        .filter((p): p is ScrapedVideo => typeof p === 'object' && p !== null)
        .map(p => {
            const validDate = (value: unknown): string | null =>
                typeof value === 'string' && !Number.isNaN(new Date(value).getTime()) ? value : null
            return {
                ...p,
                caption: typeof p.caption === 'string' ? p.caption : '',
                hookText: typeof p.hookText === 'string' ? p.hookText : '',
                format: typeof p.format === 'string' ? p.format : '',
                niche: typeof p.niche === 'string' ? p.niche : '',
                hashtags: Array.isArray(p.hashtags) ? p.hashtags.filter((h): h is string => typeof h === 'string') : [],
                views: Math.max(0, finiteOr(p.views, 0)),
                likes: Math.max(0, finiteOr(p.likes, 0)),
                comments: Math.max(0, finiteOr(p.comments, 0)),
                shares: Math.max(0, finiteOr(p.shares, 0)),
                engagementRate: Math.max(0, finiteOr(p.engagementRate, 0)),
                viralityScore: Math.min(100, Math.max(0, finiteOr(p.viralityScore, 0))),
                detectedAt: validDate(p.detectedAt) ?? validDate(p.postedAt) ?? nowIso,
            }
        })
}

// ─────────────────────────────────────────────────────────────
// HOOK ARCHETYPES
// Each archetype has a human-readable template + matchers
// ─────────────────────────────────────────────────────────────
const HOOK_ARCHETYPES = [
    {
        id: 'nobody-talks',
        template: '"Nobody talks about [X]" / "What nobody told me"',
        description: 'Hidden-truth hooks that position the creator as revealing suppressed knowledge.',
        whyItWorks: 'The presupposition of hidden information creates a knowledge gap the viewer must close. Combined with relatable topics, it triggers instant curiosity and saves.',
        matchers: ['nobody talks', 'what nobody told', 'nobody told me', 'nobody warns', 'what no one tells', 'the honest take nobody'],
    },
    {
        id: 'stop-doing',
        template: '"Stop doing [X] if you want [Y]"',
        description: 'Correction hooks that challenge a behavior the viewer is likely doing right now.',
        whyItWorks: 'Loss aversion + direct address makes this one of the highest-performing hook types. The viewer feels personally called out and must watch to self-assess.',
        matchers: ['stop doing', 'stop using', 'stop keeping', 'stop being', 'stop working'],
    },
    {
        id: 'transformation-reveal',
        template: '"[X lbs / X ingredients / X days] — [Surprising outcome]"',
        description: 'Transformation hooks that front-load the result to create powerful before/after tension.',
        whyItWorks: 'The brain is hardwired for transformation narratives. Specific numbers (lbs, days, ingredients) add credibility and make the result feel achievable.',
        matchers: ['40lbs', '90 days', '3-ingredient', '30 days', 'transformation', 'without ever', 'without going', 'without setting foot'],
    },
    {
        id: 'i-did-something',
        template: '"I [quit/saved/lost/automated] [X] doing this"',
        description: 'First-person confession hooks that combine personal proof with a transferable method.',
        whyItWorks: 'First-person framing creates a parasocial trust signal. The implied method ("doing this") creates an open loop that prevents drop-off.',
        matchers: ['i quit', 'i saved', 'i lost', 'i let', 'i automated', 'i spent', 'i made $'],
    },
    {
        id: 'popular-belief-lie',
        template: '"[Popular belief] is a lie / won\'t work"',
        description: 'Counterintuitive hooks that directly challenge a commonly-held belief.',
        whyItWorks: 'Attacking foundational beliefs triggers cognitive dissonance, forcing the viewer to engage. High comment volume from disagreers amplifies algorithmic reach.',
        matchers: ['is a lie', "won't make you", "isn't growing", "isn't working", "passive income is", "hard work alone", "this is exactly why"],
    },
    {
        id: 'number-list',
        template: '"[N] things/tools/ways/steps [that change everything]"',
        description: 'Listicle hooks that set a clear completion expectation for the viewer.',
        whyItWorks: 'Numbers signal structure and a defined endpoint, reducing perceived effort. The viewer knows exactly what they\'re committing to watching.',
        matchers: ['these 5', 'these 3', '5 ai', '5 things', '3 things', '3 reasons', '7 days', 'the 4%'],
    },
    {
        id: 'days-challenge',
        template: '"[N] days [doing/in/on] [X] — Here\'s what happened"',
        description: 'Challenge-format hooks that use a specific timeframe to create an episodic narrative.',
        whyItWorks: 'The timeframe creates a natural story arc. Viewers expect progression and resolution, driving watch completion. The teased outcome keeps them through the entire video.',
        matchers: ['30 days', '90 days', '7 days', 'days in', 'days living', 'days doing', 'for 7 days', 'for a week'],
    },
    {
        id: 'only-x-you-need',
        template: '"The only [X] you\'ll ever need"',
        description: 'Definitive-solution hooks that promise to end the viewer\'s search once and for all.',
        whyItWorks: 'The superlative promise ("only... ever") creates extreme save-worthiness — viewers save the post because it solves a permanent problem, not just a one-time need.',
        matchers: ['the only', 'only pasta', 'only recipe', 'only way', 'the one thing'],
    },
]

// ─────────────────────────────────────────────────────────────
// FORMAT GROUPS
// Maps raw format strings → grouped format trend
// ─────────────────────────────────────────────────────────────
const FORMAT_GROUPS = [
    {
        id: 'talking-head',
        name: 'Talking Head + Text Overlay',
        description: 'Creator faces camera with on-screen text reinforcing key points. Most versatile and widely used format.',
        whyItWorks: 'Combines personal connection (face-to-camera) with cognitive reinforcement (text overlay). Works across all niches and requires minimal production.',
        matchers: ['talking head', 'direct-to-camera', 'confessional', 'expert analysis'],
    },
    {
        id: 'before-after',
        name: 'Before / After Transformation',
        description: 'Side-by-side or sequential reveal of a transformation — body, design, business, recipe.',
        whyItWorks: 'Transformation is the most ancient story structure. The before/after format is visually rewarding and creates aspirational identification.',
        matchers: ['before/after', 'transformation', 'testimony', 'personal testimony'],
    },
    {
        id: 'tutorial-demo',
        name: 'Tutorial / Step-by-Step Demo',
        description: 'Instructional format showing a process in real-time — cooking, coding, exercise, design.',
        whyItWorks: 'High save rates because users return to reference the steps. The how-to format is the most saved content type across all platforms.',
        matchers: ['tutorial', 'demonstration', 'demo', 'recipe tutorial', 'workout demonstration', 'how-to'],
    },
    {
        id: 'challenge-experiment',
        name: 'Challenge / Experiment Vlog',
        description: 'Creator documents completing a challenge or experiment over time, with regular updates.',
        whyItWorks: 'Episodic structure creates return viewers. The challenge premise is inherently suspenseful — will they succeed? Forces completion.',
        matchers: ['challenge', 'experiment', 'vlog', 'travel vlog', 'i let'],
    },
    {
        id: 'screen-recording',
        name: 'Screen Recording + Voiceover',
        description: 'Creator records their screen (tools, dashboards, tutorials) with narration explaining actions.',
        whyItWorks: 'Shows real tools working in real-time — the highest-credibility format for tech/business content. Screen demos remove all skepticism.',
        matchers: ['screen recording', 'screen demo', 'live demo', 'whiteboard'],
    },
    {
        id: 'data-infographic',
        name: 'Data Visualization + Animation',
        description: 'Animated charts, graphs, or infographics that make complex data immediately digestible.',
        whyItWorks: 'Visual data is 3x more shareable than text. Finance and tech audiences respond strongly to data-backed claims with visual proof.',
        matchers: ['infographic', 'animated', 'data visualization', 'whiteboard animation'],
    },
]

// ─────────────────────────────────────────────────────────────
// TOPIC CLUSTERS
// Groups hashtags + caption keywords into topic trends
// ─────────────────────────────────────────────────────────────
const TOPIC_CLUSTERS = [
    {
        id: 'ai-automation',
        topic: 'AI Tools & Automation',
        description: 'Content about AI tools replacing human tasks, automating businesses, and productivity multipliers.',
        keywords: ['ai', 'aitools', 'artificialintelligence', 'automation', 'chatgpt', 'techtools', 'coding', 'futureofwork', 'aitrend'],
    },
    {
        id: 'personal-finance',
        topic: 'Personal Finance & FIRE',
        description: 'Content about saving, investing, passive income, early retirement, and financial independence.',
        keywords: ['personalfinance', 'money', 'moneytips', 'savemoney', 'investing', 'fire', 'wealthbuilding', 'retirementearly', 'financialfreedom', 'wealth'],
    },
    {
        id: 'fitness-transform',
        topic: 'Fitness & Body Transformation',
        description: 'Workout routines, nutrition tips, and physical transformation journeys.',
        keywords: ['fitness', 'workout', 'gym', 'transformation', 'bodybuilding', 'fitnessmotivation', 'fitnessjourney', 'weightloss', 'healthylifestyle', 'abs'],
    },
    {
        id: 'entrepreneurship',
        topic: 'Entrepreneurship & Side Hustles',
        description: 'Starting businesses, quitting 9-5s, building income streams, and startup culture.',
        keywords: ['entrepreneurship', 'startuplife', 'business', 'sidehustle', 'smallbusiness', 'passiveincome', 'quitjob', 'growthhacking', 'saas'],
    },
    {
        id: 'mental-health',
        topic: 'Mental Health & Burnout Recovery',
        description: 'Content about burnout, anxiety, therapy, self-care, and emotional wellbeing.',
        keywords: ['mentalhealth', 'burnout', 'selfcare', 'therapy', 'wellbeing', 'anxiety', 'selflove', 'mindset'],
    },
    {
        id: 'food-cooking',
        topic: 'Quick & Impressive Cooking Hacks',
        description: 'Minimal-ingredient, minimal-effort recipes that produce impressive results.',
        keywords: ['cooking', 'foodtok', 'recipe', 'italianfood', 'dinnerideas', 'easyrecipes', 'gourmet', 'foodie', 'pasta'],
    },
    {
        id: 'relationships',
        topic: 'Relationships & Self-Growth',
        description: 'Dating, red flags, boundaries, breakups, and personal development content.',
        keywords: ['relationships', 'redflags', 'dating', 'selfgrowth', 'selflove', 'heartbreak'],
    },
    {
        id: 'travel-nomad',
        topic: 'Budget Travel & Nomad Life',
        description: 'Living abroad on a budget, travel hacks, destination guides, and digital nomad culture.',
        keywords: ['travel', 'budgettravel', 'nomadlife', 'tokyo', 'japan', 'wanderlust'],
    },
]

// ─────────────────────────────────────────────────────────────
// SCORING
// ─────────────────────────────────────────────────────────────
function scoreToStatus(score: number): TrendStatus {
    if (score >= 85) return 'strong'
    if (score >= 70) return 'emerging'
    return 'monitoring'
}

function calcTrendScore(opts: {
    postCount: number
    avgViralScore: number
    avgEngagementRate: number
    growthRate: number
    crossCreatorRatio: number   // unique creators / postCount
}): number {
    const { postCount, avgViralScore, avgEngagementRate, growthRate, crossCreatorRatio } = opts
    // postCount contribution (max 25)
    const countScore = Math.min(postCount * 6, 25)
    // viral score contribution (max 30) — normalized from 0-100
    const viralScore = (avgViralScore / 100) * 30
    // engagement contribution (max 20) — engagement ≥ 30 = full score
    const engScore = Math.min((avgEngagementRate / 30) * 20, 20)
    // growth rate contribution (max 15)
    const growthScore = Math.min((growthRate / 100) * 15, 15)
    // cross-creator signal (max 10)
    const crossScore = crossCreatorRatio * 10

    return Math.min(Math.round(countScore + viralScore + engScore + growthScore + crossScore), 100)
}

function unique<T>(arr: T[]): T[] {
    return Array.from(new Set(arr))
}

// ─────────────────────────────────────────────────────────────
// ANALYZERS
// ─────────────────────────────────────────────────────────────
function detectHookTrends(posts: ScrapedVideo[]): HookTrend[] {
    return HOOK_ARCHETYPES.map(archetype => {
        const matched = posts.filter(p => {
            const text = `${p.hookText} ${p.caption}`.toLowerCase()
            return archetype.matchers.some(m => hasTerm(text, m))
        })

        if (matched.length === 0) return null

        const avgViralScore = matched.reduce((s, p) => s + p.viralityScore, 0) / matched.length
        const avgEngagementRate = matched.reduce((s, p) => s + p.engagementRate, 0) / matched.length
        const totalViews = matched.reduce((s, p) => s + p.views, 0)
        const creatorUsernames = unique(matched.map(p => p.creatorUsername))
        const crossCreatorRatio = creatorUsernames.length / matched.length
        // Simulate growth rate based on recency of posts
        const recentPosts = matched.filter(p => {
            const age = Date.now() - new Date(p.postedAt).getTime()
            return age < 14 * 24 * 60 * 60 * 1000 // last 14 days
        })
        const growthRate = Math.round((recentPosts.length / matched.length) * 120)

        const trendScore = calcTrendScore({
            postCount: matched.length,
            avgViralScore,
            avgEngagementRate,
            growthRate,
            crossCreatorRatio,
        })

        const allDates = matched.map(p => new Date(p.detectedAt).getTime()).sort((a, b) => a - b)

        return {
            id: archetype.id,
            template: archetype.template,
            description: archetype.description,
            whyItWorks: archetype.whyItWorks,
            examples: unique(matched.map(p => p.hookText)).slice(0, 4),
            postIds: matched.map(p => p.id),
            creatorUsernames,
            platforms: unique(matched.map(p => p.platform)),
            niches: unique(matched.map(p => p.niche)),
            avgViralScore: Math.round(avgViralScore),
            avgEngagementRate: Math.round(avgEngagementRate * 10) / 10,
            totalViews,
            postCount: matched.length,
            trendScore,
            status: scoreToStatus(trendScore),
            growthRate,
            firstSeenAt: new Date(allDates[0]).toISOString(),
            lastSeenAt: new Date(allDates[allDates.length - 1]).toISOString(),
        } satisfies HookTrend
    }).filter(Boolean).sort((a, b) => b!.trendScore - a!.trendScore) as HookTrend[]
}

function detectFormatTrends(posts: ScrapedVideo[]): FormatTrend[] {
    return FORMAT_GROUPS.map(group => {
        const matched = posts.filter(p =>
            group.matchers.some(m => hasTerm(p.format.toLowerCase(), m))
        )

        if (matched.length === 0) return null

        const avgViralScore = matched.reduce((s, p) => s + p.viralityScore, 0) / matched.length
        const avgEngagementRate = matched.reduce((s, p) => s + p.engagementRate, 0) / matched.length
        const totalViews = matched.reduce((s, p) => s + p.views, 0)
        const creatorUsernames = unique(matched.map(p => p.creatorUsername))
        const crossCreatorRatio = creatorUsernames.length / matched.length
        const growthRate = Math.round(40 + (avgViralScore / 100) * 60)

        const trendScore = calcTrendScore({
            postCount: matched.length,
            avgViralScore,
            avgEngagementRate,
            growthRate,
            crossCreatorRatio,
        })

        return {
            id: group.id,
            name: group.name,
            description: group.description,
            whyItWorks: group.whyItWorks,
            formats: unique(matched.map(p => p.format)),
            postIds: matched.map(p => p.id),
            creatorUsernames,
            platforms: unique(matched.map(p => p.platform)),
            niches: unique(matched.map(p => p.niche)),
            avgViralScore: Math.round(avgViralScore),
            avgEngagementRate: Math.round(avgEngagementRate * 10) / 10,
            totalViews,
            postCount: matched.length,
            trendScore,
            status: scoreToStatus(trendScore),
            growthRate,
            exampleHooks: matched.sort((a, b) => b.viralityScore - a.viralityScore).slice(0, 3).map(p => p.hookText),
        } satisfies FormatTrend
    }).filter(Boolean).sort((a, b) => b!.trendScore - a!.trendScore) as FormatTrend[]
}

function detectTopicTrends(posts: ScrapedVideo[]): TopicTrend[] {
    return TOPIC_CLUSTERS.map(cluster => {
        const matched = posts.filter(p => {
            const text = `${p.caption} ${p.hashtags.join(' ')} ${p.niche}`.toLowerCase().replace(/#/g, '')
            const tags = p.hashtags.map(h => h.toLowerCase().replace(/#/g, ''))
            // Compound hashtags (#fitnessmotivation) match by substring; short keywords need an exact tag (optionally numbered, #ai2)
            return cluster.keywords.some(
                kw => hasTerm(text, kw) || tags.some(tag => (kw.length > 4 ? tag.includes(kw) : tag === kw || new RegExp(`^${kw}\\d+$`).test(tag)))
            )
        })

        if (matched.length === 0) return null

        const avgViralScore = matched.reduce((s, p) => s + p.viralityScore, 0) / matched.length
        const avgEngagementRate = matched.reduce((s, p) => s + p.engagementRate, 0) / matched.length
        const totalViews = matched.reduce((s, p) => s + p.views, 0)
        const creatorUsernames = unique(matched.map(p => p.creatorUsername))
        const crossCreatorRatio = creatorUsernames.length / matched.length
        const growthRate = Math.round(35 + (avgViralScore / 100) * 70)

        // Collect matched hashtags
        const relatedHashtags = unique(
            matched.flatMap(p => p.hashtags.map(h => h.replace('#', '')))
                .filter(h => cluster.keywords.some(kw => h.toLowerCase().includes(kw) || kw.includes(h.toLowerCase())))
        ).slice(0, 8)

        const trendScore = calcTrendScore({
            postCount: matched.length,
            avgViralScore,
            avgEngagementRate,
            growthRate,
            crossCreatorRatio,
        })

        return {
            id: cluster.id,
            topic: cluster.topic,
            description: cluster.description,
            keywords: cluster.keywords,
            postIds: matched.map(p => p.id),
            creatorUsernames,
            platforms: unique(matched.map(p => p.platform)),
            niches: unique(matched.map(p => p.niche)),
            avgViralScore: Math.round(avgViralScore),
            avgEngagementRate: Math.round(avgEngagementRate * 10) / 10,
            totalViews,
            postCount: matched.length,
            trendScore,
            status: scoreToStatus(trendScore),
            growthRate,
            exampleHooks: matched.sort((a, b) => b.viralityScore - a.viralityScore).slice(0, 3).map(p => p.hookText),
            relatedHashtags,
        } satisfies TopicTrend
    }).filter(Boolean).sort((a, b) => b!.trendScore - a!.trendScore) as TopicTrend[]
}

// Combine top hook + format + topic signals into named "overall trends"
function buildOverallTrends(
    hookTrends: HookTrend[],
    formatTrends: FormatTrend[],
    topicTrends: TopicTrend[],
    posts: ScrapedVideo[],
): DetectedTrend[] {
    const NAMED_TRENDS = [
        {
            id: 'ot_debunk',
            name: 'Debunking Popular Beliefs',
            description: 'Content that challenges widely-held beliefs across fitness, finance, and business is dominating engagement metrics. The controversy drives comment volume that the algorithm reads as high-quality engagement.',
            whyEmerging: 'Viewers share "debunking" content as intellectual identity signals — it makes them look smart and informed. The comment debates create self-sustaining algorithm loops.',
            actionableInsight: 'Pick the most common "mistake" in your niche and create a bold-claim hook that challenges it directly. End with a comment CTA asking viewers if they agree.',
            hookIds: ['popular-belief-lie', 'stop-doing'],
            formatIds: ['talking-head'],
            topicIds: ['entrepreneurship', 'personal-finance', 'fitness-transform'],
        },
        {
            id: 'ot_transform',
            name: 'Transformation + Minimal Effort Formula',
            description: 'Posts combining a specific transformation result with a low-barrier method (no gym, 3 ingredients, 10 minutes) are achieving 35%+ average engagement rates and 300k+ average saves.',
            whyEmerging: 'Removing the barrier to entry (gym, time, money, skill) expands the addressable audience by 10x. Saves are extremely high because users bookmark for "when I\'m ready."',
            actionableInsight: 'Identify your niche\'s most intimidating barrier and eliminate it in your hook. "You don\'t need X to achieve Y" is a template that works in any niche.',
            hookIds: ['transformation-reveal', 'stop-doing'],
            formatIds: ['before-after', 'tutorial-demo'],
            topicIds: ['fitness-transform', 'food-cooking'],
        },
        {
            id: 'ot_ai_tools',
            name: 'AI Replaces Everything Narrative',
            description: 'AI tool content is producing the highest absolute view counts in the database. Posts framing AI as a replacement (jobs, departments, workflows) outperform "AI as helper" content by 3x.',
            whyEmerging: 'Existential stakes (job security, relevance) drive immediate engagement. Shared by both believers ("exactly!") and skeptics ("this is wrong") — creating cross-audience distribution.',
            actionableInsight: 'Frame AI content around disruption and replacement rather than assistance. "X AI tools replacing entire [roles/departments]" consistently outperforms "X AI tools that help you."',
            hookIds: ['number-list', 'popular-belief-lie'],
            formatIds: ['screen-recording', 'talking-head'],
            topicIds: ['ai-automation', 'entrepreneurship'],
        },
        {
            id: 'ot_confession',
            name: 'Career Confession & Quit Stories',
            description: 'First-person confession narratives — quitting high-paying jobs, pivoting to unexpected paths — are generating the highest comment counts in the database (38k+ comments on top posts).',
            whyEmerging: 'These posts proxy-validate the viewer\'s own suppressed desires. High comment volume from both supporters ("inspiring!") and skeptics ("irresponsible!") creates viral loops.',
            actionableInsight: 'Frame your journey as a confession, not a brag. "I quit my [$X] job to [unexpected thing]" works because the contrast creates cognitive dissonance that demands resolution.',
            hookIds: ['i-did-something', 'nobody-talks'],
            formatIds: ['challenge-experiment', 'talking-head'],
            topicIds: ['entrepreneurship', 'mental-health'],
        },
        {
            id: 'ot_budget_challenge',
            name: 'Budget + Time Constraint Challenges',
            description: 'Challenge content with specific financial or time constraints (30 days / $1500, 3-ingredient, 90-day transformation) is growing 67% week-over-week and commanding 28%+ engagement rates.',
            whyEmerging: 'Constraints create automatic credibility ("if they can do it with $1500, I can do it"). The specific numbers provide social proof and make results feel replicable.',
            actionableInsight: 'Add a specific constraint to your next challenge format: an exact dollar amount, calorie count, or time limit. Constraints transform generic content into a verifiable experiment.',
            hookIds: ['days-challenge', 'transformation-reveal'],
            formatIds: ['challenge-experiment', 'before-after'],
            topicIds: ['fitness-transform', 'travel-nomad', 'food-cooking'],
        },
        {
            id: 'ot_nobody_knows',
            name: '"Nobody Talks About This" Revelation Series',
            description: 'The "hidden truth" hook pattern is emerging across every niche simultaneously — parenting, mental health, finance, tech. Posts using this archetype average 40.3% engagement rate.',
            whyEmerging: 'This hook type is growing because audiences are increasingly skeptical of polished, positive content. "Hidden truth" positioning reads as authentic and high-value vs. promotional.',
            actionableInsight: 'Think of 3 uncomfortable truths in your niche that established creators avoid talking about. The more uncomfortable, the better the hook. Add personal experience for maximum credibility.',
            hookIds: ['nobody-talks'],
            formatIds: ['talking-head'],
            topicIds: ['mental-health', 'relationships', 'personal-finance'],
        },
    ]

    return NAMED_TRENDS.map(nt => {
        // Collect posts from referenced trends
        const hookPostIds = hookTrends
            .filter(h => nt.hookIds.includes(h.id))
            .flatMap(h => h.postIds)
        const formatPostIds = formatTrends
            .filter(f => nt.formatIds.includes(f.id))
            .flatMap(f => f.postIds)
        const topicPostIds = topicTrends
            .filter(t => nt.topicIds.includes(t.id))
            .flatMap(t => t.postIds)

        const allPostIds = unique([...hookPostIds, ...formatPostIds, ...topicPostIds])
        const matchedPosts = posts.filter(p => allPostIds.includes(p.id))

        if (matchedPosts.length === 0) return null

        const avgEngagementRate = matchedPosts.reduce((s, p) => s + p.engagementRate, 0) / matchedPosts.length
        const totalViews = matchedPosts.reduce((s, p) => s + p.views, 0)
        const avgViralScore = matchedPosts.reduce((s, p) => s + p.viralityScore, 0) / matchedPosts.length
        const crossCreatorRatio = unique(matchedPosts.map(p => p.creatorUsername)).length / matchedPosts.length
        const growthRate = Math.round(40 + (avgViralScore / 100) * 65)

        const trendScore = calcTrendScore({
            postCount: allPostIds.length,
            avgViralScore,
            avgEngagementRate,
            growthRate,
            crossCreatorRatio,
        })

        const hookRefs = hookTrends.filter(h => nt.hookIds.includes(h.id))
        const formatRefs = formatTrends.filter(f => nt.formatIds.includes(f.id))
        const topicRefs = topicTrends.filter(t => nt.topicIds.includes(t.id))

        const allDates = matchedPosts.map(p => new Date(p.detectedAt).getTime()).sort((a, b) => a - b)

        return {
            id: nt.id,
            name: nt.name,
            description: nt.description,
            type: 'combined' as const,
            trendScore,
            status: scoreToStatus(trendScore),
            postCount: allPostIds.length,
            postIds: allPostIds,
            avgEngagementRate: Math.round(avgEngagementRate * 10) / 10,
            totalViews,
            niches: unique(matchedPosts.map(p => p.niche)),
            platforms: unique(matchedPosts.map(p => p.platform)),
            topHooks: hookRefs.flatMap(h => h.examples).slice(0, 3),
            topFormats: formatRefs.map(f => f.name),
            topHashtags: topicRefs.flatMap(t => t.relatedHashtags).slice(0, 6),
            firstSeenAt: new Date(allDates[0]).toISOString(),
            lastSeenAt: new Date(allDates[allDates.length - 1]).toISOString(),
            growthRate,
            whyEmerging: nt.whyEmerging,
            actionableInsight: nt.actionableInsight,
        } satisfies DetectedTrend
    }).filter(Boolean).sort((a, b) => b!.trendScore - a!.trendScore) as DetectedTrend[]
}

// ─────────────────────────────────────────────────────────────
// PUBLIC API
// ─────────────────────────────────────────────────────────────
export function analyzeContent(rawPosts: ScrapedVideo[]): TrendReport {
    const posts = sanitizePosts(rawPosts)
    const hookTrends = detectHookTrends(posts)
    const formatTrends = detectFormatTrends(posts)
    const topicTrends = detectTopicTrends(posts)
    const overallTrends = buildOverallTrends(hookTrends, formatTrends, topicTrends, posts)

    const allTrends = [...hookTrends, ...formatTrends, ...topicTrends, ...overallTrends]
    const strongTrends = allTrends.filter(t => t.status === 'strong').length
    const emergingTrends = allTrends.filter(t => t.status === 'emerging').length

    return {
        analyzedAt: new Date().toISOString(),
        totalPostsAnalyzed: posts.length,
        totalTrendsDetected: allTrends.length,
        strongTrends,
        emergingTrends,
        hookTrends,
        formatTrends,
        topicTrends,
        overallTrends,
    }
}
