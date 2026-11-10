import { describe, test, expect, vi, beforeEach } from 'vitest'
import { useCreditStore, type CreditInfo } from '@/lib/credits/credit-store'

const sample: CreditInfo = { remaining: 40, used: 10, plan: 'free', resetAt: '2026-12-01T00:00:00Z' }

beforeEach(() => {
    useCreditStore.setState({ credits: null, isLoading: false })
    vi.unstubAllGlobals()
})

describe('credit store', () => {
    test('starts empty and not loading', () => {
        const { credits, isLoading } = useCreditStore.getState()
        expect(credits).toBeNull()
        expect(isLoading).toBe(false)
    })

    test('setCredits stores the info', () => {
        useCreditStore.getState().setCredits(sample)
        expect(useCreditStore.getState().credits).toEqual(sample)
    })

    test('updateRemaining returns a new object and leaves the previous one untouched', () => {
        useCreditStore.getState().setCredits(sample)
        const before = useCreditStore.getState().credits

        useCreditStore.getState().updateRemaining(12)

        const after = useCreditStore.getState().credits
        expect(after).toEqual({ ...sample, remaining: 12 })
        expect(after).not.toBe(before)
        expect(before?.remaining).toBe(40)
        expect(sample.remaining).toBe(40)
    })

    test('updateRemaining is a no-op when credits are not loaded', () => {
        useCreditStore.getState().updateRemaining(5)
        expect(useCreditStore.getState().credits).toBeNull()
    })

    test('fetchCredits stores response and clears loading flag', async () => {
        const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => sample })
        vi.stubGlobal('fetch', fetchMock)

        const pending = useCreditStore.getState().fetchCredits()
        expect(useCreditStore.getState().isLoading).toBe(true)
        await pending

        expect(fetchMock).toHaveBeenCalledWith('/api/credits/usage')
        expect(useCreditStore.getState().credits).toEqual(sample)
        expect(useCreditStore.getState().isLoading).toBe(false)
    })

    test('fetchCredits keeps existing credits on non-ok response', async () => {
        useCreditStore.getState().setCredits(sample)
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, json: vi.fn() }))

        await useCreditStore.getState().fetchCredits()

        expect(useCreditStore.getState().credits).toEqual(sample)
        expect(useCreditStore.getState().isLoading).toBe(false)
    })

    test('fetchCredits swallows network errors, logs, and clears loading flag', async () => {
        const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
        vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))

        await expect(useCreditStore.getState().fetchCredits()).resolves.toBeUndefined()

        expect(errorSpy).toHaveBeenCalled()
        expect(useCreditStore.getState().credits).toBeNull()
        expect(useCreditStore.getState().isLoading).toBe(false)
    })

    test('fetchCredits handles malformed JSON without leaving loading stuck', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => { throw new SyntaxError('bad json') } }))

        await useCreditStore.getState().fetchCredits()

        expect(useCreditStore.getState().isLoading).toBe(false)
    })
})
