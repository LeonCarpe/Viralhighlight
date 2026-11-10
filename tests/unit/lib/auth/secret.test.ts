import { describe, test, expect } from 'vitest'
import { isValidSecret, bearerToken } from '@/lib/auth/secret'

describe('isValidSecret', () => {
    test('accepts identical secrets', () => {
        expect(isValidSecret('s3cret', 's3cret')).toBe(true)
    })

    test('rejects different secrets of equal length', () => {
        expect(isValidSecret('s3creT', 's3cret')).toBe(false)
    })

    test('rejects different secrets of different length without throwing', () => {
        expect(isValidSecret('short', 'a-much-longer-secret-value')).toBe(false)
    })

    test.each([null, undefined, ''])('rejects provided=%j', (provided) => {
        expect(isValidSecret(provided, 'x')).toBe(false)
    })

    test.each([undefined, ''])('fails closed when expected is %j', (expected) => {
        expect(isValidSecret('anything', expected)).toBe(false)
        expect(isValidSecret(undefined, expected)).toBe(false)
    })

    test('does not match the literal string "undefined"', () => {
        expect(isValidSecret('undefined', undefined)).toBe(false)
    })

    test('handles unicode secrets', () => {
        expect(isValidSecret('pässwörd-🔐', 'pässwörd-🔐')).toBe(true)
        expect(isValidSecret('pässwörd-🔓', 'pässwörd-🔐')).toBe(false)
    })
})

describe('bearerToken', () => {
    const req = (headers: Record<string, string> = {}) => new Request('https://x.test', { headers })

    test('extracts token from Authorization header', () => {
        expect(bearerToken(req({ authorization: 'Bearer abc.def' }))).toBe('abc.def')
    })

    test('returns null when header is missing', () => {
        expect(bearerToken(req())).toBeNull()
    })

    test('empty bearer header (Headers trims it to "Bearer") never validates', () => {
        const token = bearerToken(req({ authorization: 'Bearer ' }))
        expect(isValidSecret(token, 'real-secret')).toBe(false)
    })

    test('returns raw value when scheme is not Bearer (caller must still validate)', () => {
        expect(bearerToken(req({ authorization: 'Basic abc' }))).toBe('Basic abc')
    })

    test('only strips the leading prefix', () => {
        expect(bearerToken(req({ authorization: 'Bearer a Bearer b' }))).toBe('a Bearer b')
    })

    test('composes with isValidSecret', () => {
        expect(isValidSecret(bearerToken(req({ authorization: 'Bearer cron-key' })), 'cron-key')).toBe(true)
        expect(isValidSecret(bearerToken(req()), 'cron-key')).toBe(false)
    })
})
