import { describe, expect, it } from 'vitest'
import data from '@/lib/data/current_trends.json'
import { detectTrendPlatform, getActiveTrends, getCurrentTrendsContext } from '@/lib/data/current-trends'

const asOf = new Date(`${data.asOf}T12:00:00Z`)
const daysAfter = (n: number) => new Date(asOf.getTime() + n * 86_400_000)

describe('current trends dataset', () => {
    it('every trend cites known sources and has a valid expiry date', () => {
        const sourceIds = new Set(Object.keys(data.sources))
        for (const t of data.trends) {
            expect(t.sources.length, t.id).toBeGreaterThan(0)
            for (const id of t.sources) expect(sourceIds.has(id), `${t.id} -> ${id}`).toBe(true)
            expect(t.validUntil, t.id).toMatch(/^\d{4}-\d{2}-\d{2}$/)
            expect(t.validUntil >= data.asOf, `${t.id} already expired when published`).toBe(true)
        }
        expect(new Set(data.trends.map(t => t.id)).size).toBe(data.trends.length)
    })

    it('has both TikTok and Instagram entries', () => {
        expect(data.trends.some(t => t.platform === 'tiktok')).toBe(true)
        expect(data.trends.some(t => t.platform === 'instagram')).toBe(true)
    })
})

describe('getCurrentTrendsContext', () => {
    it('filters by platform and keeps cross-platform items', () => {
        const ig = getActiveTrends({ platform: 'instagram', now: asOf, limit: 100 })
        expect(ig.length).toBeGreaterThan(5)
        expect(ig.every(t => t.platform === 'instagram' || t.platform === 'both')).toBe(true)
        const tt = getActiveTrends({ platform: 'tiktok', now: asOf, limit: 100 })
        expect(tt.every(t => t.platform === 'tiktok' || t.platform === 'both')).toBe(true)
    })

    it('drops items after their validUntil date', () => {
        const early = getActiveTrends({ now: asOf, limit: 200 }).map(t => t.id)
        const later = getActiveTrends({ now: daysAfter(20), limit: 200 }).map(t => t.id)
        expect(early).toContain('tt-paparazzi-bow')
        expect(later).not.toContain('tt-paparazzi-bow')
        expect(later).toContain('tt-its-time-mariah')
    })

    it('returns nothing once the whole file is older than 30 days', () => {
        expect(getCurrentTrendsContext({ now: daysAfter(31) })).toBe('')
        expect(getCurrentTrendsContext({ now: daysAfter(5) })).toContain('CURRENT TRENDS')
    })

    it('puts niche matches first', () => {
        const [first] = getActiveTrends({ platform: 'tiktok', niche: 'food', now: asOf, limit: 3 })
        expect(first.niches.some(n => n.includes('food'))).toBe(true)
    })

    it('includes dated header, audio and platform signals', () => {
        const text = getCurrentTrendsContext({ platform: 'instagram', now: asOf })
        expect(text).toContain(`as of ${data.asOf}`)
        expect(text).toMatch(/audio: /)
        expect(text).toContain('Reels reach is driven by watch time')
    })
})

describe('detectTrendPlatform', () => {
    it('uses the input platform, then the slug prefix', () => {
        expect(detectTrendPlatform('Instagram', 'hook-generator')).toBe('instagram')
        expect(detectTrendPlatform(undefined, 'tiktok-hook-generator')).toBe('tiktok')
        expect(detectTrendPlatform('linkedin', 'youtube-shorts-hook-generator')).toBe('youtube')
        expect(detectTrendPlatform(undefined, 'hook-generator')).toBeUndefined()
    })
})
