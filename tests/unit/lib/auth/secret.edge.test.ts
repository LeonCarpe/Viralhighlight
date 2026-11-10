import { describe, test, expect } from 'vitest'
import { bearerToken, isValidSecret } from '@/lib/auth/secret'

const req = (authorization?: string) => new Request('https://x.test', authorization ? { headers: { authorization } } : {})

describe('bug hunt: bearer token parsing', () => {
    test('scheme is case-insensitive (RFC 7235)', () => {
        expect(bearerToken(req('bearer abc'))).toBe('abc')
        expect(bearerToken(req('BEARER abc'))).toBe('abc')
    })

    test('a bare secret with no Bearer scheme is not accepted as a token', () => {
        expect(isValidSecret(bearerToken(req('cron-key')), 'cron-key')).toBe(false)
    })

    test('other schemes are not accepted as a token', () => {
        expect(isValidSecret(bearerToken(req('Basic cron-key')), 'cron-key')).toBe(false)
        expect(bearerToken(req('Basic cron-key'))).toBeNull()
    })

    test('"Bearer" followed by padding whitespace is trimmed to the token', () => {
        expect(bearerToken(req('Bearer   abc  '))).toBe('abc')
    })

    test('empty bearer value yields null, not an empty or "Bearer" token', () => {
        expect(bearerToken(req('Bearer '))).toBeNull()
    })
})
