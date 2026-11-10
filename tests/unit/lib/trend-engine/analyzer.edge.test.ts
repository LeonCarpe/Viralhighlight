import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest'
import { analyzeContent } from '@/lib/trend-engine/analyzer'
import type { ScrapedVideo } from '@/lib/data/viral-library-db'

const NOW = '2026-06-15T12:00:00.000Z'
let n = 0
const v = (o: Record<string, unknown> = {}): ScrapedVideo =>
    ({
        id: `v${++n}`, platform: 'tiktok', url: '', thumbnail: '', creatorName: 'c', creatorUsername: `c${n}`,
        caption: 'zzz', hashtags: [], niche: 'zzz', views: 10, likes: 1, comments: 1, shares: 1, engagementRate: 5,
        postedAt: NOW, durationSeconds: 5, hookText: 'zzz', hookType: 'x', hookBreakdown: '', contentStructure: '',
        contentCategory: 'x', patternTags: [], retentionDrivers: [], format: 'zzz', callToAction: '',
        viralityScore: 50, whyItWorked: '', detectedAt: NOW, source: 'manual', ...o,
    }) as unknown as ScrapedVideo

beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(NOW))
})
afterEach(() => vi.useRealTimers())

describe('bug hunt: malformed posts must not crash the whole report', () => {
    test('missing hashtags array', () => {
        expect(() => analyzeContent([v({ hashtags: undefined })])).not.toThrow()
    })

    test('null caption / hookText / format / niche', () => {
        expect(() => analyzeContent([v({ caption: null, hookText: null, format: null, niche: null })])).not.toThrow()
    })

    test('invalid detectedAt on a matched post (toISOString RangeError)', () => {
        expect(() => analyzeContent([v({ hookText: 'stop doing x', detectedAt: 'garbage' })])).not.toThrow()
    })

    test('null entry in the posts array', () => {
        expect(() => analyzeContent([v(), null as unknown as ScrapedVideo])).not.toThrow()
    })

    test('null posts argument', () => {
        expect(() => analyzeContent(null as unknown as ScrapedVideo[])).not.toThrow()
    })
})

describe('bug hunt: numeric robustness', () => {
    test('NaN virality or engagement never produces NaN trend scores', () => {
        const r = analyzeContent([v({ hookText: 'stop doing x', viralityScore: NaN, engagementRate: NaN, views: NaN })])
        for (const t of r.hookTrends) {
            expect(Number.isFinite(t.trendScore)).toBe(true)
            expect(['monitoring', 'emerging', 'strong']).toContain(t.status)
            expect(Number.isFinite(t.totalViews)).toBe(true)
        }
    })

    test('negative metrics never lower the score below 0', () => {
        const r = analyzeContent([v({ hookText: 'stop doing x', viralityScore: -500, engagementRate: -500 })])
        expect(r.hookTrends[0].trendScore).toBeGreaterThanOrEqual(0)
    })

    test('virality above 100 cannot push a single weak post into "strong"', () => {
        const r = analyzeContent([v({ hookText: 'stop doing x', viralityScore: 1e9, engagementRate: 0, postedAt: '2020-01-01T00:00:00Z' })])
        expect(r.hookTrends[0].status).not.toBe('strong')
    })
})

describe('bug hunt: keyword matching false positives', () => {
    test('"ai" inside ordinary words ("said", "plain", "again") does not create an AI trend', () => {
        const r = analyzeContent([v({ caption: 'I said it plain, again and again' })])
        expect(r.topicTrends.map((t) => t.id)).not.toContain('ai-automation')
    })

    test('"abs" in "absolutely" does not create a fitness trend', () => {
        const r = analyzeContent([v({ caption: 'absolutely no idea' })])
        expect(r.topicTrends.map((t) => t.id)).not.toContain('fitness-transform')
    })

    test('"fire" in "fired" / "fireworks" does not create a finance trend', () => {
        const r = analyzeContent([v({ caption: 'fireworks after I got fired' })])
        expect(r.topicTrends.map((t) => t.id)).not.toContain('personal-finance')
    })

    test('"the only" inside "bother only" style text is not an archetype match', () => {
        const r = analyzeContent([v({ hookText: 'breathe only through your nose', caption: '' })])
        expect(r.hookTrends.map((t) => t.id)).not.toContain('only-x-you-need')
    })

    test('"demo" inside "democracy" does not create a tutorial format trend', () => {
        const r = analyzeContent([v({ format: 'democracy explainer' })])
        expect(r.formatTrends.map((t) => t.id)).not.toContain('tutorial-demo')
    })
})

describe('bug hunt: output integrity', () => {
    test('trend postIds all reference posts from the input', () => {
        const posts = [v({ hookText: 'nobody talks', format: 'talking head', hashtags: ['#mentalhealth'] }), v({ hookText: 'stop doing x' })]
        const ids = new Set(posts.map((p) => p.id))
        const r = analyzeContent(posts)
        for (const t of [...r.hookTrends, ...r.formatTrends, ...r.topicTrends, ...r.overallTrends]) {
            for (const id of t.postIds) expect(ids.has(id)).toBe(true)
        }
    })


    test('statuses are consistent with score thresholds (>=85 strong, >=70 emerging)', () => {
        const posts = Array.from({ length: 5 }, (_, i) => v({ hookText: 'stop doing x', viralityScore: 40 + i * 12, engagementRate: 10 + i * 6 }))
        const r = analyzeContent(posts)
        for (const t of [...r.hookTrends, ...r.formatTrends, ...r.topicTrends, ...r.overallTrends]) {
            const expected = t.trendScore >= 85 ? 'strong' : t.trendScore >= 70 ? 'emerging' : 'monitoring'
            expect(t.status).toBe(expected)
        }
    })
})
