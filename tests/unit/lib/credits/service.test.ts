import { describe, test, expect, vi, beforeEach } from 'vitest'
import { sqlMock, callOf } from '../../../helpers/sql-mock'

vi.mock('@/lib/db', () => ({ sql: sqlMock }))

import {
    getCredits,
    checkAndDeductCredits,
    refundCredits,
    grantCreditPack,
    resetMonthlyCredits,
} from '@/lib/credits/service'
import { FREE_MONTHLY_CREDITS, PRO_MONTHLY_CREDITS } from '@/lib/credits/config'

beforeEach(() => {
    sqlMock.mockReset()
})

describe('getCredits', () => {
    test('sums monthly and pack credits into remaining', async () => {
        sqlMock.mockResolvedValueOnce([
            { credits_remaining: 30, pack_credits: 20, credits_used: 5, credits_reset_at: '2026-12-01T00:00:00Z', plan: 'free' },
        ])

        const info = await getCredits('u1')

        expect(info.remaining).toBe(50)
        expect(info.used).toBe(5)
        expect(info.plan).toBe('free')
        expect(info.resetAt).toBeInstanceOf(Date)
        expect(info.resetAt.toISOString()).toBe('2026-12-01T00:00:00.000Z')
        expect(callOf(0).values).toEqual(['u1'])
    })

    test('throws when user does not exist', async () => {
        sqlMock.mockResolvedValueOnce([])
        await expect(getCredits('ghost')).rejects.toThrow('User not found')
    })

    test('propagates database errors', async () => {
        sqlMock.mockRejectedValueOnce(new Error('connection reset'))
        await expect(getCredits('u1')).rejects.toThrow('connection reset')
    })

    test('handles zero balances', async () => {
        sqlMock.mockResolvedValueOnce([
            { credits_remaining: 0, pack_credits: 0, credits_used: 50, credits_reset_at: '2026-12-01', plan: 'free' },
        ])
        expect((await getCredits('u1')).remaining).toBe(0)
    })
})

describe('checkAndDeductCredits', () => {
    test('deducts atomically and logs usage on success', async () => {
        sqlMock.mockResolvedValueOnce([{ remaining: 46 }]).mockResolvedValueOnce([])

        const result = await checkAndDeductCredits('u1', 4, 'hook-generator', 'gpt-4o-mini')

        expect(result).toEqual({ ok: true, remaining: 46 })
        expect(sqlMock).toHaveBeenCalledTimes(2)
        const update = callOf(0)
        expect(update.text).toContain('UPDATE users')
        expect(update.text).toContain('credits_remaining + pack_credits >=')
        expect(update.values).toContain('u1')
        expect(update.values.filter((v) => v === 4).length).toBeGreaterThanOrEqual(1)
        const log = callOf(1)
        expect(log.text).toContain('INSERT INTO usage_log')
        expect(log.values).toEqual(['u1', 'hook-generator', 4, 'gpt-4o-mini'])
    })

    test('returns ok:false with current balance and does not log when insufficient', async () => {
        sqlMock.mockResolvedValueOnce([]).mockResolvedValueOnce([{ remaining: 3 }])

        const result = await checkAndDeductCredits('u1', 20, 'script-generator', 'm')

        expect(result).toEqual({ ok: false, remaining: 3 })
        expect(sqlMock).toHaveBeenCalledTimes(2)
        expect(callOf(1).text).toContain('SELECT')
        for (let i = 0; i < sqlMock.mock.calls.length; i++) {
            expect(callOf(i).text).not.toContain('usage_log')
        }
    })

    test('returns remaining 0 when user row is missing', async () => {
        sqlMock.mockResolvedValueOnce([]).mockResolvedValueOnce([])
        expect(await checkAndDeductCredits('ghost', 4, 't', 'm')).toEqual({ ok: false, remaining: 0 })
    })

    test('spends monthly credits before pack credits (SQL contract)', async () => {
        sqlMock.mockResolvedValueOnce([{ remaining: 0 }]).mockResolvedValueOnce([])
        await checkAndDeductCredits('u1', 4, 't', 'm')
        const { text } = callOf(0)
        expect(text).toMatch(/credits_remaining = CASE WHEN credits_remaining >= \? THEN credits_remaining - \? ELSE 0 END/)
        expect(text).toMatch(/pack_credits = CASE WHEN credits_remaining >= \? THEN pack_credits ELSE pack_credits - \(\? - credits_remaining\) END/)
    })

    test('propagates database errors from the deduction', async () => {
        sqlMock.mockRejectedValueOnce(new Error('db down'))
        await expect(checkAndDeductCredits('u1', 4, 't', 'm')).rejects.toThrow('db down')
        expect(sqlMock).toHaveBeenCalledTimes(1)
    })

    test('propagates errors from the usage log insert', async () => {
        sqlMock.mockResolvedValueOnce([{ remaining: 10 }]).mockRejectedValueOnce(new Error('log failed'))
        await expect(checkAndDeductCredits('u1', 4, 't', 'm')).rejects.toThrow('log failed')
    })

    test('concurrent callers each issue their own atomic update', async () => {
        sqlMock
            .mockResolvedValueOnce([{ remaining: 4 }])
            .mockResolvedValueOnce([])
            .mockResolvedValueOnce([])
            .mockResolvedValueOnce([{ remaining: 4 }])
        // Interleaving of mock results is irrelevant here; the guarantee is one UPDATE per call.
        await Promise.all([checkAndDeductCredits('u1', 4, 't', 'm'), checkAndDeductCredits('u1', 4, 't', 'm')])
        const updates = sqlMock.mock.calls.filter((_, i) => callOf(i).text.includes('UPDATE users'))
        expect(updates).toHaveLength(2)
    })
})

describe('refundCredits', () => {
    test('returns cost to monthly balance and decrements used', async () => {
        sqlMock.mockResolvedValueOnce([])

        await expect(refundCredits('u1', 8)).resolves.toBeUndefined()

        const { text, values } = callOf(0)
        expect(text).toContain('credits_remaining = credits_remaining + ?')
        expect(text).toContain('credits_used = credits_used - ?')
        expect(values).toEqual([8, 8, 'u1'])
    })

    test('propagates database errors', async () => {
        sqlMock.mockRejectedValueOnce(new Error('boom'))
        await expect(refundCredits('u1', 4)).rejects.toThrow('boom')
    })
})

describe('grantCreditPack', () => {
    test('returns true when the purchase was newly recorded', async () => {
        sqlMock.mockResolvedValueOnce([{ id: 'u1' }])

        expect(await grantCreditPack('cs_1', 'u1', 1000)).toBe(true)

        const { text, values } = callOf(0)
        expect(text).toContain('ON CONFLICT (stripe_session_id) DO NOTHING')
        expect(values).toEqual(['cs_1', 'u1', 1000, 1000])
    })

    test('returns false for a replayed webhook (idempotent)', async () => {
        sqlMock.mockResolvedValueOnce([])
        expect(await grantCreditPack('cs_1', 'u1', 1000)).toBe(false)
    })

    test('uses a single statement so purchase row and balance cannot diverge', async () => {
        sqlMock.mockResolvedValueOnce([{ id: 'u1' }])
        await grantCreditPack('cs_2', 'u1', 5)
        expect(sqlMock).toHaveBeenCalledTimes(1)
    })

    test('propagates database errors', async () => {
        sqlMock.mockRejectedValueOnce(new Error('nope'))
        await expect(grantCreditPack('cs', 'u', 1)).rejects.toThrow('nope')
    })
})

describe('resetMonthlyCredits', () => {
    test('returns the reset users and passes plan allowances as parameters', async () => {
        const users = [
            { id: 'a', email: 'a@x.com', name: 'A', plan: 'pro', locale: 'en' },
            { id: 'b', email: 'b@x.com', name: 'B', plan: 'free', locale: 'es' },
        ]
        sqlMock.mockResolvedValueOnce(users)

        const result = await resetMonthlyCredits()

        expect(result).toEqual(users)
        const { text, values } = callOf(0)
        expect(values).toEqual([PRO_MONTHLY_CREDITS, FREE_MONTHLY_CREDITS])
        expect(text).toContain("interval '30 days'")
        expect(text).toContain("pack_credits = 0 OR plan = 'pro'")
    })

    test('returns empty list when nobody is due', async () => {
        sqlMock.mockResolvedValueOnce([])
        expect(await resetMonthlyCredits()).toEqual([])
    })

    test('propagates database errors', async () => {
        sqlMock.mockRejectedValueOnce(new Error('timeout'))
        await expect(resetMonthlyCredits()).rejects.toThrow('timeout')
    })
})
