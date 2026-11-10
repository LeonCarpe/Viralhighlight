import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest'
import { analyzeContent } from '@/lib/trend-engine/analyzer'
import type { ScrapedVideo } from '@/lib/data/viral-library-db'

const NOW = '2026-06-15T12:00:00.000Z'
const DAY = 86_400_000

const iso = (daysAgo: number) => new Date(Date.parse(NOW) - daysAgo * DAY).toISOString()

let seq = 0
const video = (over: Partial<ScrapedVideo> = {}): ScrapedVideo => ({
    id: `v${++seq}`,
    platform: 'tiktok',
    url: 'https://example.com',
    thumbnail: '',
    creatorName: 'C',
    creatorUsername: `creator${seq}`,
    caption: 'zzz',
    hashtags: [],
    niche: 'zzz',
    views: 1000,
    likes: 100,
    comments: 10,
    shares: 5,
    engagementRate: 10,
    postedAt: iso(1),
    durationSeconds: 30,
    hookText: 'zzz',
    hookType: 'curiosity' as ScrapedVideo['hookType'],
    hookBreakdown: '',
    contentStructure: '',
    contentCategory: 'educational' as ScrapedVideo['contentCategory'],
    patternTags: [],
    retentionDrivers: [],
    format: 'zzz',
    callToAction: '',
    viralityScore: 50,
    whyItWorked: '',
    detectedAt: iso(2),
    source: 'manual',
    ...over,
})

beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(NOW))
})
afterEach(() => vi.useRealTimers())

describe('analyzeContent report shape', () => {
    test('empty input yields an empty report', () => {
        expect(analyzeContent([])).toEqual({
            analyzedAt: NOW,
            totalPostsAnalyzed: 0,
            totalTrendsDetected: 0,
            strongTrends: 0,
            emergingTrends: 0,
            hookTrends: [],
            formatTrends: [],
            topicTrends: [],
            overallTrends: [],
        })
    })

    test('posts matching nothing produce no trends but still count as analyzed', () => {
        const r = analyzeContent([video(), video()])
        expect(r.totalPostsAnalyzed).toBe(2)
        expect(r.totalTrendsDetected).toBe(0)
    })

    test('totalTrendsDetected is the sum of all trend lists', () => {
        const r = analyzeContent([
            video({ hookText: 'Nobody talks about this', format: 'Talking Head', hashtags: ['#mentalhealth'] }),
        ])
        expect(r.totalTrendsDetected).toBe(
            r.hookTrends.length + r.formatTrends.length + r.topicTrends.length + r.overallTrends.length
        )
        expect(r.totalTrendsDetected).toBeGreaterThan(0)
    })
})

describe('hook trends', () => {
    test('detects archetype from hookText case-insensitively', () => {
        const v = video({ hookText: 'NOBODY TALKS about burnout' })
        const [trend] = analyzeContent([v]).hookTrends
        expect(trend.id).toBe('nobody-talks')
        expect(trend.postIds).toEqual([v.id])
        expect(trend.postCount).toBe(1)
    })

    test('also matches on caption', () => {
        const r = analyzeContent([video({ caption: 'Stop doing cardio like this' })])
        expect(r.hookTrends.map(t => t.id)).toEqual(['stop-doing'])
    })

    test('aggregates metrics across matched posts', () => {
        const a = video({ hookText: 'stop doing x', views: 100, viralityScore: 60, engagementRate: 10 })
        const b = video({ hookText: 'stop using y', views: 300, viralityScore: 80, engagementRate: 20 })
        const [t] = analyzeContent([a, b]).hookTrends
        expect(t.totalViews).toBe(400)
        expect(t.avgViralScore).toBe(70)
        expect(t.avgEngagementRate).toBe(15)
        expect(t.creatorUsernames).toHaveLength(2)
        expect(t.examples).toEqual(['stop doing x', 'stop using y'])
    })

    test('limits examples to 4 unique hooks', () => {
        const vs = Array.from({ length: 6 }, (_, i) => video({ hookText: `stop doing thing ${i}` }))
        const [t] = analyzeContent(vs).hookTrends
        expect(t.examples).toHaveLength(4)
        expect(t.postCount).toBe(6)
    })

    test('deduplicates identical example hooks', () => {
        const [t] = analyzeContent([
            video({ hookText: 'stop doing x' }),
            video({ hookText: 'stop doing x' }),
        ]).hookTrends
        expect(t.examples).toEqual(['stop doing x'])
    })

    test('growth rate is 120 when all posts are recent and 0 when none are within 14 days', () => {
        const recent = analyzeContent([video({ hookText: 'stop doing x', postedAt: iso(1) })]).hookTrends[0]
        const old = analyzeContent([video({ hookText: 'stop doing x', postedAt: iso(30) })]).hookTrends[0]
        expect(recent.growthRate).toBe(120)
        expect(old.growthRate).toBe(0)
    })

    test('treats an unparseable postedAt as not recent', () => {
        const [t] = analyzeContent([video({ hookText: 'stop doing x', postedAt: 'garbage' })]).hookTrends
        expect(t.growthRate).toBe(0)
    })

    test('firstSeenAt / lastSeenAt span detectedAt dates', () => {
        const [t] = analyzeContent([
            video({ hookText: 'stop doing x', detectedAt: iso(5) }),
            video({ hookText: 'stop doing y', detectedAt: iso(1) }),
            video({ hookText: 'stop doing z', detectedAt: iso(3) }),
        ]).hookTrends
        expect(t.firstSeenAt).toBe(iso(5))
        expect(t.lastSeenAt).toBe(iso(1))
    })

    test('collects distinct platforms and niches', () => {
        const [t] = analyzeContent([
            video({ hookText: 'stop doing x', platform: 'tiktok', niche: 'fitness' }),
            video({ hookText: 'stop doing y', platform: 'instagram', niche: 'fitness' }),
        ]).hookTrends
        expect(t.platforms.sort()).toEqual(['instagram', 'tiktok'])
        expect(t.niches).toEqual(['fitness'])
    })

    test('hook trends are sorted by trendScore descending', () => {
        const strong = Array.from({ length: 3 }, () =>
            video({ hookText: 'nobody talks', viralityScore: 95, engagementRate: 35 })
        )
        const weak = video({ hookText: 'stop doing x', viralityScore: 10, engagementRate: 1, postedAt: iso(60) })
        const { hookTrends } = analyzeContent([weak, ...strong])
        const scores = hookTrends.map(t => t.trendScore)
        expect(scores).toEqual([...scores].sort((a, b) => b - a))
        expect(hookTrends[0].id).toBe('nobody-talks')
    })
})

describe('trend scoring and status', () => {
    // score = min(6n,25) + viral*0.3 + min(eng/30*20,20) + min(growth/100*15,15) + creators/n*10
    test('single recent post scores 75 (emerging)', () => {
        const [t] = analyzeContent([
            video({ hookText: 'stop doing x', viralityScore: 80, engagementRate: 30 }),
        ]).hookTrends
        // 6 + 24 + 20 + 15 + 10
        expect(t.trendScore).toBe(75)
        expect(t.status).toBe('emerging')
    })

    test('three distinct strong recent posts score 90 (strong)', () => {
        const vs = Array.from({ length: 3 }, () =>
            video({ hookText: 'stop doing x', viralityScore: 90, engagementRate: 30 })
        )
        const [t] = analyzeContent(vs).hookTrends
        // 18 + 27 + 20 + 15 + 10
        expect(t.trendScore).toBe(90)
        expect(t.status).toBe('strong')
    })

    test('weak old post is monitoring', () => {
        const [t] = analyzeContent([
            video({ hookText: 'stop doing x', viralityScore: 50, engagementRate: 10, postedAt: iso(60) }),
        ]).hookTrends
        // 6 + 15 + 6.67 + 0 + 10 = 37.67
        expect(t.trendScore).toBe(38)
        expect(t.status).toBe('monitoring')
    })

    test('score never exceeds 100', () => {
        const vs = Array.from({ length: 20 }, () =>
            video({ hookText: 'stop doing x', viralityScore: 100, engagementRate: 500 })
        )
        expect(analyzeContent(vs).hookTrends[0].trendScore).toBeLessThanOrEqual(100)
    })

    test('post count contribution caps at 25', () => {
        const mk = (n: number) =>
            analyzeContent(
                Array.from({ length: n }, () =>
                    video({ hookText: 'stop doing x', viralityScore: 0, engagementRate: 0, postedAt: iso(60) })
                )
            ).hookTrends[0].trendScore
        // 0 viral, 0 eng, 0 growth, cross ratio 1 -> count + 10
        expect(mk(5)).toBe(25 + 10)
        expect(mk(10)).toBe(25 + 10)
    })

    test('same creator repeated lowers the cross-creator signal', () => {
        const same = Array.from({ length: 2 }, () => video({ hookText: 'stop doing x', creatorUsername: 'same' }))
        const diff = Array.from({ length: 2 }, () => video({ hookText: 'stop doing x' }))
        expect(analyzeContent(same).hookTrends[0].trendScore).toBeLessThan(
            analyzeContent(diff).hookTrends[0].trendScore
        )
    })

    test('strongTrends and emergingTrends count across all trend lists', () => {
        const vs = Array.from({ length: 3 }, () =>
            video({ hookText: 'stop doing x', format: 'Tutorial', viralityScore: 95, engagementRate: 35 })
        )
        const r = analyzeContent(vs)
        const all = [...r.hookTrends, ...r.formatTrends, ...r.topicTrends, ...r.overallTrends]
        expect(r.strongTrends).toBe(all.filter(t => t.status === 'strong').length)
        expect(r.emergingTrends).toBe(all.filter(t => t.status === 'emerging').length)
        expect(r.strongTrends).toBeGreaterThan(0)
    })
})

describe('format trends', () => {
    test('matches format string case-insensitively', () => {
        const [t] = analyzeContent([video({ format: 'TALKING HEAD + text' })]).formatTrends
        expect(t.id).toBe('talking-head')
        expect(t.formats).toEqual(['TALKING HEAD + text'])
    })

    test('growth rate derives from average virality', () => {
        const [t] = analyzeContent([video({ format: 'tutorial', viralityScore: 80 })]).formatTrends
        expect(t.growthRate).toBe(88) // 40 + 0.8 * 60
    })

    test('one post can feed several format groups', () => {
        const ids = analyzeContent([video({ format: 'Tutorial challenge' })])
            .formatTrends.map(t => t.id)
            .sort()
        expect(ids).toEqual(['challenge-experiment', 'tutorial-demo'])
    })

    test('exampleHooks are the top 3 by virality', () => {
        const vs = [10, 90, 50, 70].map(s => video({ format: 'tutorial', viralityScore: s, hookText: `h${s}` }))
        const [t] = analyzeContent(vs).formatTrends
        expect(t.exampleHooks).toEqual(['h90', 'h70', 'h50'])
    })

    test('empty format string does not crash or match', () => {
        expect(analyzeContent([video({ format: '' })]).formatTrends).toEqual([])
    })
})

describe('topic trends', () => {
    test('matches hashtags with leading #', () => {
        const [t] = analyzeContent([video({ hashtags: ['#ChatGPT'], hookText: 'x' })]).topicTrends
        expect(t.id).toBe('ai-automation')
    })

    test('matches on niche and caption', () => {
        expect(analyzeContent([video({ niche: 'Fitness' })]).topicTrends.map(t => t.id)).toContain('fitness-transform')
        expect(analyzeContent([video({ caption: 'my budget travel tips' })]).topicTrends.map(t => t.id)).toContain(
            'travel-nomad'
        )
    })

    test('relatedHashtags strip # and are capped at 8', () => {
        const tags = Array.from({ length: 12 }, (_, i) => `#ai${i}`)
        const [t] = analyzeContent([video({ hashtags: tags })]).topicTrends
        expect(t.relatedHashtags).toHaveLength(8)
        expect(t.relatedHashtags.every(h => !h.includes('#'))).toBe(true)
    })

    test('growth rate derives from average virality', () => {
        const [t] = analyzeContent([video({ hashtags: ['#gym'], viralityScore: 100 })]).topicTrends
        expect(t.growthRate).toBe(105) // 35 + 70
    })
})

describe('overall (combined) trends', () => {
    test('built from hook, format and topic signals', () => {
        const v = video({ hookText: 'Nobody talks about this', format: 'Talking Head', hashtags: ['#mentalhealth'] })
        const r = analyzeContent([v])
        const ids = r.overallTrends.map(t => t.id)
        expect(ids).toContain('ot_nobody_knows')
        const t = r.overallTrends.find(x => x.id === 'ot_nobody_knows')!
        expect(t.type).toBe('combined')
        expect(t.postIds).toEqual([v.id])
        expect(t.topFormats).toContain('Talking Head + Text Overlay')
    })

    test('postIds are unique even when a post matches several signals', () => {
        const v = video({ hookText: 'nobody talks', format: 'talking head', hashtags: ['#mentalhealth'] })
        const t = analyzeContent([v]).overallTrends.find(x => x.id === 'ot_nobody_knows')!
        expect(t.postIds).toEqual([v.id])
        expect(t.postCount).toBe(1)
    })

    test('omits named trends with no supporting posts', () => {
        const r = analyzeContent([video({ format: 'travel vlog', hashtags: ['#tokyo'] })])
        expect(r.overallTrends.find(t => t.id === 'ot_ai_tools')).toBeUndefined()
    })

    test('sorted by trendScore descending', () => {
        const vs = Array.from({ length: 4 }, () =>
            video({
                hookText: 'stop doing x. is a lie',
                format: 'before/after tutorial',
                hashtags: ['#ai', '#fitness'],
                viralityScore: 85,
                engagementRate: 25,
            })
        )
        const scores = analyzeContent(vs).overallTrends.map(t => t.trendScore)
        expect(scores.length).toBeGreaterThan(1)
        expect(scores).toEqual([...scores].sort((a, b) => b - a))
    })

    test('exposes actionable copy for each detected trend', () => {
        const r = analyzeContent([video({ hookText: 'nobody talks', format: 'talking head' })])
        for (const t of r.overallTrends) {
            expect(t.whyEmerging).toBeTruthy()
            expect(t.actionableInsight).toBeTruthy()
        }
    })
})

describe('purity', () => {
    const rich = () => [
        video({
            hookText: 'Nobody talks about this',
            format: 'Talking Head',
            hashtags: ['#ai', '#fitness'],
            viralityScore: 90,
        }),
        video({ hookText: 'stop doing x', format: 'tutorial', hashtags: ['#money'], viralityScore: 40 }),
        video({ hookText: 'I quit my job', format: 'challenge', viralityScore: 70 }),
    ]

    test('does not mutate input array or posts (deep-frozen input)', () => {
        const input = rich().map(v => Object.freeze({ ...v, hashtags: Object.freeze([...v.hashtags]) as string[] }))
        Object.freeze(input)
        const before = JSON.stringify(input)
        expect(() => analyzeContent(input as ScrapedVideo[])).not.toThrow()
        expect(JSON.stringify(input)).toBe(before)
    })

    test('is deterministic for the same input and clock', () => {
        const input = rich()
        expect(analyzeContent(input)).toEqual(analyzeContent(input))
    })

    test('input order does not change trend scores', () => {
        const input = rich()
        const a = analyzeContent(input).hookTrends.map(t => [t.id, t.trendScore])
        const b = analyzeContent([...input].reverse()).hookTrends.map(t => [t.id, t.trendScore])
        expect(b).toEqual(a)
    })

    test('handles 10k posts', () => {
        const big = Array.from({ length: 10_000 }, (_, i) =>
            video({ hookText: i % 2 ? 'stop doing x' : 'nobody talks', format: 'tutorial', hashtags: ['#ai'] })
        )
        const start = performance.now()
        const r = analyzeContent(big)
        expect(r.totalPostsAnalyzed).toBe(10_000)
        expect(performance.now() - start).toBeLessThan(3000)
    })
})
