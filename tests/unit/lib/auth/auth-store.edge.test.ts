// @vitest-environment jsdom
import { describe, test, expect, beforeEach, vi } from 'vitest'
import { useAuthStore } from '@/lib/auth/auth-store'

const COOKIE = 'vh-auth'
const setRaw = (value: string) => {
    document.cookie = `${COOKIE}=${encodeURIComponent(value)}; path=/`
}
const wrap = (state: unknown) => JSON.stringify({ state, version: 0 })

beforeEach(() => {
    document.cookie = `${COOKIE}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`
    useAuthStore.setState({ user: null, isAuthenticated: false })
})

describe('bug hunt: cookie-persisted session is attacker-controlled', () => {
    test('forged cookie cannot grant a pro session without server verification', async () => {
        setRaw(wrap({ isAuthenticated: true, user: { id: 'victim', email: 'v@x.com', plan: 'pro' } }))
        await useAuthStore.persist.rehydrate()
        expect(useAuthStore.getState().user?.plan).not.toBe('pro')
    })

    test('cookie with isAuthenticated=true but no user is not treated as authenticated', async () => {
        setRaw(wrap({ isAuthenticated: true, user: null }))
        await useAuthStore.persist.rehydrate()
        expect(useAuthStore.getState().isAuthenticated).toBe(false)
    })

    test('cookie with user object missing id/email is rejected', async () => {
        setRaw(wrap({ isAuthenticated: true, user: { plan: 'pro' } }))
        await useAuthStore.persist.rehydrate()
        expect(useAuthStore.getState().isAuthenticated).toBe(false)
    })

    test('unknown plan values are rejected', async () => {
        setRaw(wrap({ isAuthenticated: true, user: { id: '1', email: 'a@b.c', name: null, avatarUrl: null, plan: 'enterprise-free-forever', stripeCustomerId: null } }))
        await useAuthStore.persist.rehydrate()
        expect(useAuthStore.getState().isAuthenticated).toBe(false)
    })

    test('stored session carries an expiry the store can enforce', async () => {
        useAuthStore.getState().setAuth({ id: '1', email: 'a@b.c', name: null, avatarUrl: null, plan: 'free', stripeCustomerId: null })
        const raw = decodeURIComponent(document.cookie.split('; ').find((c) => c.startsWith(`${COOKIE}=`))!.slice(COOKIE.length + 1))
        expect(raw).toMatch(/expires|expiresAt|exp"/i)
    })

    test('session cookie is written with the Secure attribute', () => {
        const writes: string[] = []
        const desc = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie')!
        vi.spyOn(document, 'cookie', 'set').mockImplementation((v: string) => {
            writes.push(v)
            desc.set!.call(document, v)
        })
        useAuthStore.getState().setAuth({ id: '1', email: 'a@b.c', name: null, avatarUrl: null, plan: 'free', stripeCustomerId: null })
        expect(writes.some((w) => w.startsWith(`${COOKIE}=`) && /;\s*Secure/i.test(w))).toBe(true)
    })

    test('clearAuth leaves no user data in the cookie', () => {
        useAuthStore.getState().setAuth({ id: 'u9', email: 'secret@x.com', name: 'S', avatarUrl: null, plan: 'pro', stripeCustomerId: 'cus_9' })
        useAuthStore.getState().clearAuth()
        expect(document.cookie).not.toContain('secret%40x.com')
        expect(decodeURIComponent(document.cookie)).not.toContain('secret@x.com')
    })
})

describe('bug hunt: corrupted cookies', () => {
    test.each([
        ['invalid JSON', '{not json'],
        ['JSON null', 'null'],
        ['empty object', '{}'],
        ['array', '[]'],
        ['state is a string', wrap('x')],
    ])('%s does not throw and leaves the user anonymous', async (_n, payload) => {
        setRaw(payload)
        await expect(useAuthStore.persist.rehydrate()).resolves.not.toThrow()
        expect(useAuthStore.getState().isAuthenticated).toBe(false)
        expect(useAuthStore.getState().user).toBeNull()
    })
})
