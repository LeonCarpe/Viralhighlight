import type { APIRequestContext, Page } from '@playwright/test'
import { randomUUID } from 'node:crypto'

export interface TestUser {
    name: string
    email: string
    password: string
}

export function newUser(): TestUser {
    const id = randomUUID().slice(0, 12)
    return { name: `E2E ${id}`, email: `e2e+${id}@example.com`, password: `Pw-${randomUUID()}` }
}

export async function signUpViaApi(request: APIRequestContext, user: TestUser): Promise<void> {
    const res = await request.post('/api/auth/signup', { data: { ...user, locale: 'en' } })
    if (res.status() !== 201) throw new Error(`signup failed: ${res.status()} ${await res.text()}`)
}

// Signs in through next-auth's credentials endpoint; cookies land in the context's shared jar.
export async function signInViaApi(request: APIRequestContext, user: TestUser): Promise<void> {
    const csrf = (await (await request.get('/api/auth/csrf')).json()) as { csrfToken: string }
    const res = await request.post('/api/auth/callback/credentials', {
        form: { csrfToken: csrf.csrfToken, email: user.email, password: user.password, json: 'true' },
    })
    if (!res.ok()) throw new Error(`signin failed: ${res.status()}`)
    const session = (await (await request.get('/api/auth/session')).json()) as { user?: { email?: string } }
    if (session.user?.email !== user.email) throw new Error('signin did not produce a session')
}

export async function createSignedInUser(page: Page): Promise<TestUser> {
    const user = newUser()
    await signUpViaApi(page.request, user)
    await signInViaApi(page.request, user)
    return user
}
