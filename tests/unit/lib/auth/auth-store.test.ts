// @vitest-environment jsdom
import { describe, test, expect, beforeEach } from 'vitest'
import { useAuthStore, type AuthUser } from '@/lib/auth/auth-store'

const user: AuthUser = {
    id: 'u1',
    email: 'a@b.com',
    name: 'Ana',
    avatarUrl: null,
    plan: 'free',
    stripeCustomerId: null,
}

function clearCookies() {
    document.cookie.split('; ').forEach((c) => {
        const name = c.split('=')[0]
        if (name) document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`
    })
}

beforeEach(() => {
    clearCookies()
    useAuthStore.setState({ user: null, isAuthenticated: false })
})

describe('auth store session', () => {
    test('starts unauthenticated', () => {
        const s = useAuthStore.getState()
        expect(s.user).toBeNull()
        expect(s.isAuthenticated).toBe(false)
    })

    test('setAuth stores user and flips isAuthenticated', () => {
        useAuthStore.getState().setAuth(user)
        const s = useAuthStore.getState()
        expect(s.user).toEqual(user)
        expect(s.isAuthenticated).toBe(true)
    })

    test('setAuth replaces the previous session (plan upgrade)', () => {
        useAuthStore.getState().setAuth(user)
        useAuthStore.getState().setAuth({ ...user, plan: 'pro', stripeCustomerId: 'cus_1' })
        expect(useAuthStore.getState().user).toMatchObject({ plan: 'pro', stripeCustomerId: 'cus_1' })
    })

    test('clearAuth resets state', () => {
        useAuthStore.getState().setAuth(user)
        useAuthStore.getState().clearAuth()
        const s = useAuthStore.getState()
        expect(s.user).toBeNull()
        expect(s.isAuthenticated).toBe(false)
    })

    test('clearAuth on an anonymous store is harmless', () => {
        expect(() => useAuthStore.getState().clearAuth()).not.toThrow()
        expect(useAuthStore.getState().isAuthenticated).toBe(false)
    })

    test('does not mutate the user object passed in', () => {
        const input = Object.freeze({ ...user })
        expect(() => useAuthStore.getState().setAuth(input)).not.toThrow()
        useAuthStore.getState().clearAuth()
        expect(input).toEqual(user)
    })
})

describe('auth store cookie persistence', () => {
    test('persists the session into the vh-auth cookie', () => {
        useAuthStore.getState().setAuth(user)
        expect(document.cookie).toContain('vh-auth=')
        const raw = decodeURIComponent(document.cookie.split('; ').find((c) => c.startsWith('vh-auth='))!.slice('vh-auth='.length))
        expect(JSON.parse(raw).state).toEqual({ user, isAuthenticated: true })
    })

    test('persists only user and isAuthenticated (no functions)', () => {
        useAuthStore.getState().setAuth(user)
        const raw = decodeURIComponent(document.cookie.split('; ').find((c) => c.startsWith('vh-auth='))!.slice('vh-auth='.length))
        expect(Object.keys(JSON.parse(raw).state).sort()).toEqual(['isAuthenticated', 'user'])
    })

    test('rehydrates session from an existing cookie', async () => {
        const payload = JSON.stringify({ state: { user, isAuthenticated: true }, version: 0 })
        document.cookie = `vh-auth=${encodeURIComponent(payload)}; path=/`

        await useAuthStore.persist.rehydrate()

        expect(useAuthStore.getState().user).toEqual(user)
        expect(useAuthStore.getState().isAuthenticated).toBe(true)
    })

    test('a cleared session does not rehydrate as authenticated', async () => {
        useAuthStore.getState().setAuth(user)
        useAuthStore.getState().clearAuth()

        await useAuthStore.persist.rehydrate()

        expect(useAuthStore.getState().isAuthenticated).toBe(false)
        expect(useAuthStore.getState().user).toBeNull()
    })

    test('rehydrate with no cookie keeps anonymous state', async () => {
        await useAuthStore.persist.rehydrate()
        expect(useAuthStore.getState().isAuthenticated).toBe(false)
    })

    test('survives special characters in user fields', async () => {
        const odd = { ...user, name: 'Ñandú; "quoted" =x 🚀', email: 'a+b@x.com' }
        useAuthStore.getState().setAuth(odd)

        await useAuthStore.persist.rehydrate()

        expect(useAuthStore.getState().user).toEqual(odd)
    })
})
