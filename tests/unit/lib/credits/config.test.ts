import { describe, test, expect } from 'vitest'
import {
    TOOL_CREDIT_COST,
    DEFAULT_CREDIT_COST,
    FREE_MONTHLY_CREDITS,
    PRO_MONTHLY_CREDITS,
    CREDIT_PACK_AMOUNT,
    getCreditCost,
} from '@/lib/credits/config'

describe('getCreditCost', () => {
    test.each([
        ['hook-generator', 4],
        ['video-ideas', 8],
        ['profile-analyzer', 16],
        ['script-generator', 20],
    ])('returns tier price for %s', (slug, expected) => {
        expect(getCreditCost(slug)).toBe(expected)
    })

    test('falls back to default cost for unknown slug', () => {
        expect(getCreditCost('does-not-exist')).toBe(DEFAULT_CREDIT_COST)
    })

    test('falls back to default cost for empty slug', () => {
        expect(getCreditCost('')).toBe(DEFAULT_CREDIT_COST)
    })

    test.each(['constructor', 'toString', '__proto__', 'hasOwnProperty'])(
        'falls back to default for Object.prototype key "%s"',
        (slug) => {
            expect(getCreditCost(slug)).toBe(DEFAULT_CREDIT_COST)
        },
    )

    test('is case-sensitive', () => {
        expect(getCreditCost('Hook-Generator')).toBe(DEFAULT_CREDIT_COST)
    })
})

describe('credit pricing tiers', () => {
    test('every price is a positive integer in the known tier set', () => {
        const tiers = new Set([4, 8, 16, 20])
        for (const [slug, cost] of Object.entries(TOOL_CREDIT_COST)) {
            expect(Number.isInteger(cost), slug).toBe(true)
            expect(tiers.has(cost), `${slug} -> ${cost}`).toBe(true)
        }
    })

    test('default cost equals the cheapest tier', () => {
        expect(DEFAULT_CREDIT_COST).toBe(Math.min(...Object.values(TOOL_CREDIT_COST)))
    })

    test('pro allowance exceeds free allowance and every tool is affordable on free', () => {
        expect(PRO_MONTHLY_CREDITS).toBeGreaterThan(FREE_MONTHLY_CREDITS)
        expect(Math.max(...Object.values(TOOL_CREDIT_COST))).toBeLessThanOrEqual(FREE_MONTHLY_CREDITS)
    })

    test('credit pack amount is positive', () => {
        expect(CREDIT_PACK_AMOUNT).toBeGreaterThan(0)
    })
})
