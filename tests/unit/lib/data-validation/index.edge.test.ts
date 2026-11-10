import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest'
import { validateAccount, validateAndFilterPosts } from '@/lib/data-validation'
import type { ScrapedInstagramAccount, ScrapedInstagramPost } from '@/lib/social-scraper/types'

beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-06-15T12:00:00Z'))
})
afterEach(() => vi.useRealTimers())

const acct = (o: Record<string, unknown> = {}) =>
    ({ username: 'creator', display_name: 'C', follower_count: 100, post_count: 5, ...o }) as unknown as ScrapedInstagramAccount
let n = 0
const post = (o: Record<string, unknown> = {}) =>
    ({ post_id: `p${++n}`, username: 'creator', likes: 1, comments: 1, views: 1, timestamp: '2026-06-01T00:00:00Z', ...o }) as unknown as ScrapedInstagramPost
const good = (k: number) => Array.from({ length: k }, () => post())

describe('bug hunt: validateAccount with malformed input', () => {
    test.each([null, undefined])('%s account is reported invalid instead of throwing', (a) => {
        const r = validateAccount(a as unknown as ScrapedInstagramAccount, 'creator')
        expect(r.valid).toBe(false)
    })

    test('non-string username is invalid instead of throwing', () => {
        expect(validateAccount(acct({ username: 42 }), 'creator').valid).toBe(false)
    })

    test('missing expectedUsername does not throw', () => {
        expect(() => validateAccount(acct(), undefined as unknown as string)).not.toThrow()
    })

    test('NaN follower_count is not treated as healthy data', () => {
        const r = validateAccount(acct({ follower_count: NaN }), 'creator')
        expect(r.confidence).not.toBe('HIGH')
    })

    test('string follower_count is not treated as healthy data', () => {
        const r = validateAccount(acct({ follower_count: '1000' }), 'creator')
        expect(r.confidence).not.toBe('HIGH')
    })

    test('Infinity follower_count is flagged', () => {
        expect(validateAccount(acct({ follower_count: Infinity }), 'creator').confidence).not.toBe('HIGH')
    })

    test('whitespace-only username is invalid', () => {
        expect(validateAccount(acct({ username: '   ' }), 'creator').valid).toBe(false)
    })

})

describe('bug hunt: validateAndFilterPosts with malformed input', () => {
    test.each([null, undefined])('%s posts yields an empty LOW result instead of throwing', (p) => {
        const r = validateAndFilterPosts(p as unknown as ScrapedInstagramPost[], 'creator')
        expect(r.posts).toEqual([])
        expect(r.confidence).toBe('LOW')
    })

    test.each([null, undefined, 'string', 42])('non-object post %j is dropped instead of throwing', (bad) => {
        const r = validateAndFilterPosts([...good(9), bad as unknown as ScrapedInstagramPost], 'creator')
        expect(r.posts).toHaveLength(9)
        expect(r.removed).toBe(1)
    })

    test.each([
        ['likes NaN', { likes: NaN }],
        ['likes undefined', { likes: undefined }],
        ['comments null', { comments: null }],
        ['views string', { views: '1000' }],
        ['likes Infinity', { likes: Infinity }],
    ])('post with %s is removed', (_n, o) => {
        const r = validateAndFilterPosts([...good(9), post(o)], 'creator')
        expect(r.removed).toBe(1)
    })

    test.each([
        ['null', null],
        ['undefined', undefined],
        ['number', 1750000000000],
        ['object', {}],
    ])('timestamp of type %s is removed without throwing', (_n, timestamp) => {
        const r = validateAndFilterPosts([...good(9), post({ timestamp })], 'creator')
        expect(r.removed).toBe(1)
    })


    test('missing expectedUsername does not throw', () => {
        expect(() => validateAndFilterPosts(good(5), undefined as unknown as string)).not.toThrow()
    })

    test('NaN follower count does not poison the engagement check', () => {
        const r = validateAndFilterPosts(good(10), 'creator', NaN)
        expect(r.confidence).toBe('HIGH')
    })


})
