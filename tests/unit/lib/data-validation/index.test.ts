import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest'
import { validateAccount, validateAndFilterPosts, mergeConfidence, type DataConfidence } from '@/lib/data-validation'
import type { ScrapedInstagramAccount, ScrapedInstagramPost } from '@/lib/social-scraper/types'

const NOW = '2026-06-15T12:00:00Z'

const account = (over: Partial<ScrapedInstagramAccount> = {}): ScrapedInstagramAccount =>
    ({
        username: 'creator',
        display_name: 'Creator',
        follower_count: 1000,
        post_count: 50,
        ...over,
    }) as ScrapedInstagramAccount

let seq = 0
const post = (over: Partial<ScrapedInstagramPost> = {}): ScrapedInstagramPost =>
    ({
        post_id: `p${++seq}`,
        shortcode: 'sc',
        username: 'creator',
        caption: '',
        likes: 100,
        comments: 10,
        views: 1000,
        timestamp: '2026-06-01T00:00:00Z',
        thumbnail: '',
        video_url: '',
        is_video: true,
        is_reel: true,
        hashtags: [],
        ...over,
    }) as ScrapedInstagramPost

const posts = (n: number, over: Partial<ScrapedInstagramPost> = {}) => Array.from({ length: n }, () => post(over))

beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(NOW))
})
afterEach(() => vi.useRealTimers())

describe('validateAccount', () => {
    test('complete account is valid with HIGH confidence', () => {
        expect(validateAccount(account(), 'creator')).toEqual({ valid: true, confidence: 'HIGH', warnings: [] })
    })

    test('normalizes @ prefix and case of expected username', () => {
        expect(validateAccount(account({ username: 'Creator' }), '@CREATOR').valid).toBe(true)
    })

    test('missing username is a hard failure', () => {
        const r = validateAccount(account({ username: '' }), 'creator')
        expect(r).toEqual({ valid: false, confidence: 'LOW', warnings: ['Missing username'] })
    })

    test('username mismatch is a hard failure that names both usernames', () => {
        const r = validateAccount(account({ username: 'other' }), 'creator')
        expect(r.valid).toBe(false)
        expect(r.confidence).toBe('LOW')
        expect(r.warnings[0]).toContain('other')
        expect(r.warnings[0]).toContain('creator')
    })

    test('negative follower_count is a hard failure', () => {
        const r = validateAccount(account({ follower_count: -1 }), 'creator')
        expect(r).toEqual({ valid: false, confidence: 'LOW', warnings: ['Negative follower_count'] })
    })

    test.each([
        ['follower_count 0', { follower_count: 0 }, 'follower_count'],
        ['follower_count missing', { follower_count: undefined }, 'follower_count'],
        ['display_name missing', { display_name: '' }, 'display_name'],
        ['post_count 0', { post_count: 0 }, 'post_count'],
    ])('%s degrades to MEDIUM but stays valid', (_n, over, fragment) => {
        const r = validateAccount(account(over as Partial<ScrapedInstagramAccount>), 'creator')
        expect(r.valid).toBe(true)
        expect(r.confidence).toBe('MEDIUM')
        expect(r.warnings.some(w => w.includes(fragment))).toBe(true)
    })

    test('multiple soft issues accumulate warnings without dropping below MEDIUM', () => {
        const r = validateAccount(account({ follower_count: 0, display_name: '', post_count: 0 }), 'creator')
        expect(r.confidence).toBe('MEDIUM')
        expect(r.warnings).toHaveLength(3)
    })

    test('does not mutate the account', () => {
        const input = Object.freeze(account())
        expect(() => validateAccount(input, '@creator')).not.toThrow()
    })
})

describe('validateAndFilterPosts', () => {
    test('empty list returns LOW with a warning', () => {
        expect(validateAndFilterPosts([], 'creator')).toEqual({
            posts: [],
            confidence: 'LOW',
            warnings: ['Empty post list'],
            removed: 0,
        })
    })

    test('ten clean posts keep HIGH confidence and no warnings', () => {
        const input = posts(10)
        const r = validateAndFilterPosts(input, 'creator')
        expect(r.posts).toHaveLength(10)
        expect(r.removed).toBe(0)
        expect(r.confidence).toBe('HIGH')
        expect(r.warnings).toEqual([])
    })

    test('removes posts without post_id', () => {
        const r = validateAndFilterPosts([...posts(9), post({ post_id: '' })], 'creator')
        expect(r.posts).toHaveLength(9)
        expect(r.removed).toBe(1)
    })

    test.each([
        ['likes', { likes: -1 }],
        ['comments', { comments: -1 }],
        ['views', { views: -1 }],
    ])('removes posts with negative %s', (_n, over) => {
        const r = validateAndFilterPosts([...posts(9), post(over)], 'creator')
        expect(r.removed).toBe(1)
    })

    test('keeps posts with zero metrics', () => {
        const r = validateAndFilterPosts([post({ likes: 0, comments: 0, views: 0 })], 'creator')
        expect(r.posts).toHaveLength(1)
    })

    test.each([
        ['invalid date', 'not-a-date'],
        ['empty timestamp', ''],
        ['before Instagram launch', '2010-10-05T00:00:00Z'],
        ['more than 1h in the future', '2026-06-15T13:00:01Z'],
    ])('removes posts with %s', (_n, timestamp) => {
        const r = validateAndFilterPosts([...posts(9), post({ timestamp })], 'creator')
        expect(r.removed).toBe(1)
    })

    test('accepts timestamps within 1h clock skew and on launch day', () => {
        const r = validateAndFilterPosts(
            [post({ timestamp: '2026-06-15T12:59:00Z' }), post({ timestamp: '2010-10-06T00:00:00Z' })],
            'creator'
        )
        expect(r.removed).toBe(0)
    })

    test('removes posts whose username differs, keeps those with no username', () => {
        const r = validateAndFilterPosts(
            [...posts(8), post({ username: 'stranger' }), post({ username: '' })],
            '@Creator'
        )
        expect(r.removed).toBe(1)
        expect(r.posts).toHaveLength(9)
    })

    test('deduplicates by post_id keeping the first occurrence', () => {
        const first = post({ post_id: 'dup', likes: 1 })
        const second = post({ post_id: 'dup', likes: 2 })
        const r = validateAndFilterPosts([first, second, ...posts(8)], 'creator')
        expect(r.removed).toBe(1)
        expect(r.posts.find(p => p.post_id === 'dup')?.likes).toBe(1)
    })

    test('1-30% removed gives MEDIUM with count warning', () => {
        const r = validateAndFilterPosts([...posts(9), post({ post_id: '' })], 'creator')
        expect(r.confidence).toBe('MEDIUM')
        expect(r.warnings).toContain('1 post(s) removed by validation')
    })

    test('exactly 30% removed is not yet LOW (threshold is exclusive)', () => {
        const r = validateAndFilterPosts([...posts(7), ...posts(3, { likes: -1 })], 'creator')
        expect(r.removed).toBe(3)
        expect(r.confidence).toBe('MEDIUM')
    })

    test('more than 30% removed gives LOW with percentage warning', () => {
        const r = validateAndFilterPosts([...posts(6), ...posts(4, { likes: -1 })], 'creator')
        expect(r.confidence).toBe('LOW')
        expect(r.warnings[0]).toContain('40%')
        expect(r.warnings[0]).toContain('4/10')
    })

    test('fewer than 5 remaining posts gives MEDIUM with a warning', () => {
        const r = validateAndFilterPosts(posts(4), 'creator')
        expect(r.confidence).toBe('MEDIUM')
        expect(r.warnings.some(w => w.includes('Only 4'))).toBe(true)
    })

    test('too few posts does not upgrade an already LOW result', () => {
        const r = validateAndFilterPosts([...posts(2), ...posts(8, { likes: -1 })], 'creator')
        expect(r.confidence).toBe('LOW')
    })

    test('all posts removed yields empty list and LOW', () => {
        const r = validateAndFilterPosts(posts(5, { likes: -1 }), 'creator')
        expect(r.posts).toEqual([])
        expect(r.confidence).toBe('LOW')
        expect(r.removed).toBe(5)
    })

    test('flags likes above followers x3 as implausible', () => {
        const r = validateAndFilterPosts([...posts(9), post({ likes: 3001 })], 'creator', 1000)
        expect(r.confidence).toBe('MEDIUM')
        expect(r.warnings.some(w => w.includes('implausibly high'))).toBe(true)
    })

    test('flags comments above likes x2 as implausible', () => {
        const r = validateAndFilterPosts([...posts(9), post({ likes: 10, comments: 21 })], 'creator', 1000)
        expect(r.warnings.some(w => w.includes('1 post(s) have implausibly'))).toBe(true)
    })

    test('boundary values are not implausible', () => {
        const r = validateAndFilterPosts([...posts(9), post({ likes: 3000, comments: 6000 })], 'creator', 1000)
        expect(r.confidence).toBe('HIGH')
    })

    test.each([undefined, 0])('skips engagement check when followerCount is %s', fc => {
        const r = validateAndFilterPosts([...posts(9), post({ likes: 999999 })], 'creator', fc)
        expect(r.confidence).toBe('HIGH')
    })

    test('does not mutate the input array or its posts', () => {
        const input = Object.freeze([...posts(6), post({ post_id: '' })].map(p => Object.freeze(p)))
        const snapshot = JSON.stringify(input)
        const r = validateAndFilterPosts(input as ScrapedInstagramPost[], 'creator')
        expect(JSON.stringify(input)).toBe(snapshot)
        expect(r.posts).not.toBe(input)
    })

    test('handles 10k posts quickly', () => {
        const big = Array.from({ length: 10_000 }, () => post())
        const start = performance.now()
        const r = validateAndFilterPosts(big, 'creator', 5000)
        expect(r.posts).toHaveLength(10_000)
        expect(performance.now() - start).toBeLessThan(1000)
    })
})

describe('mergeConfidence', () => {
    const levels: DataConfidence[] = ['HIGH', 'MEDIUM', 'LOW']
    const rank = { HIGH: 2, MEDIUM: 1, LOW: 0 }

    test.each(levels.flatMap(a => levels.map(b => [a, b] as const)))('merge(%s, %s) returns the lower', (a, b) => {
        const expected = rank[a] <= rank[b] ? a : b
        expect(mergeConfidence(a, b)).toBe(expected)
    })

    test('is commutative', () => {
        for (const a of levels) for (const b of levels) expect(mergeConfidence(a, b)).toBe(mergeConfidence(b, a))
    })
})
