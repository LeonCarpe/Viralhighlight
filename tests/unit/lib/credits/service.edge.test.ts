import { describe, test, expect, vi, beforeEach } from 'vitest'
import { sqlMock, callOf } from '../../../helpers/sql-mock'

vi.mock('@/lib/db', () => ({ sql: sqlMock }))

import { checkAndDeductCredits, refundCredits, grantCreditPack, resetMonthlyCredits } from '@/lib/credits/service'

beforeEach(() => sqlMock.mockReset())

const INVALID_COSTS = [0, -5, -0.01, 1.5, NaN, Infinity]

describe('bug hunt: deduction failure modes', () => {
    test('usage-log failure after a successful deduction must not leak credits (refund issued)', async () => {
        sqlMock
            .mockResolvedValueOnce([{ remaining: 46 }]) // deduction ok
            .mockRejectedValueOnce(new Error('usage_log insert failed'))
            .mockResolvedValue([]) // any compensating statement

        await checkAndDeductCredits('u1', 4, 'hook-generator', 'm').catch(() => undefined)

        const refund = sqlMock.mock.calls.some((_, i) => /GREATEST\(credits_used - \?, 0\)/.test(callOf(i).text))
        expect(refund).toBe(true)
    })

    test.each(INVALID_COSTS)('rejects invalid cost %s before touching the database (negative cost would mint credits)', async (cost) => {
        sqlMock.mockResolvedValue([{ remaining: 999 }])
        const result = await checkAndDeductCredits('u1', cost, 't', 'm').catch(() => ({ ok: false }))
        expect(result.ok).toBe(false)
        expect(sqlMock).not.toHaveBeenCalled()
    })

    test.each(['', '   '])('rejects blank userId %j', async (userId) => {
        const result = await checkAndDeductCredits(userId, 4, 't', 'm').catch(() => ({ ok: false }))
        expect(result.ok).toBe(false)
        expect(sqlMock).not.toHaveBeenCalled()
    })

    test('failed deduction (not enough credits) never writes a usage log row', async () => {
        sqlMock.mockResolvedValueOnce([]).mockResolvedValueOnce([{ remaining: 0 }])
        await checkAndDeductCredits('u1', 4, 't', 'm')
        const wroteLog = sqlMock.mock.calls.some((_, i) => callOf(i).text.includes('INSERT INTO usage_log'))
        expect(wroteLog).toBe(false)
    })
})

describe('bug hunt: refunds', () => {
    test.each(INVALID_COSTS)('refund of invalid amount %s is rejected (a negative refund would debit, a huge one would mint)', async (cost) => {
        sqlMock.mockResolvedValue([])
        await refundCredits('u1', cost).catch(() => undefined)
        expect(sqlMock).not.toHaveBeenCalled()
    })

    test('refund SQL is bounded: credits_used cannot go negative', async () => {
        sqlMock.mockResolvedValue([])
        await refundCredits('u1', 4)
        expect(callOf(0).text).toMatch(/GREATEST\(\s*credits_used - \?\s*,\s*0\s*\)|WHERE[^;]*credits_used\s*>=\s*\?/)
    })
})

describe('bug hunt: double claim', () => {
    test('replaying the same Stripe session grants credits only once (stateful fake of the CTE)', async () => {
        const seen = new Set<string>()
        sqlMock.mockImplementation(async (_s: TemplateStringsArray, session: string, userId: string) => {
            if (seen.has(session)) return []
            seen.add(session)
            return [{ id: userId }]
        })

        const results = await Promise.all([
            grantCreditPack('cs_1', 'u1', 1000),
            grantCreditPack('cs_1', 'u1', 1000),
            grantCreditPack('cs_1', 'u1', 1000),
        ])

        expect(results.filter(Boolean)).toHaveLength(1)
    })

    test.each([0, -1000, 1.5, NaN])('rejects invalid pack size %s', async (credits) => {
        sqlMock.mockResolvedValue([{ id: 'u1' }])
        const granted = await grantCreditPack('cs_1', 'u1', credits).catch(() => false)
        expect(granted).toBe(false)
        expect(sqlMock).not.toHaveBeenCalled()
    })

    test('rejects an empty Stripe session id (would collapse all purchases onto one idempotency key)', async () => {
        sqlMock.mockResolvedValue([{ id: 'u1' }])
        const granted = await grantCreditPack('', 'u1', 1000).catch(() => false)
        expect(granted).toBe(false)
        expect(sqlMock).not.toHaveBeenCalled()
    })
})

describe('bug hunt: monthly reset', () => {
    test('a user overdue by several periods does not get re-reset on every cron run', async () => {
        sqlMock.mockResolvedValue([])
        await resetMonthlyCredits()
        // Advancing by a flat 30 days leaves reset_at in the past for long-overdue rows,
        // so each subsequent cron run grants a fresh allowance again.
        expect(callOf(0).text).toMatch(/credits_reset_at\s*=\s*[^,]*(GREATEST|NOW\(\))/i)
    })
})
