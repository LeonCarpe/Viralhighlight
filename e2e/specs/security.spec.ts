// Adversarial probes. A FAILING test here is a suspected bug in the app, not a flaky test.
import { randomUUID } from 'node:crypto'
import { test, expect } from '../support/fixtures'
import { newUser, signInViaApi, signUpViaApi } from '../support/api'
import { BROWSER_UA } from '../support/ua'

const b64 = (o: unknown): string => Buffer.from(JSON.stringify(o)).toString('base64url')
const SESSION_COOKIES = ['next-auth.session-token']
const PROTECTED_API = ['/api/credits/usage', '/api/history']

test.describe('forged / tampered sessions', () => {
    const forged: Record<string, string> = {
        garbage: 'not-a-jwt',
        'alg:none': `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ id: '1', email: 'a@b.c', plan: 'pro', exp: 9999999999 })}.`,
        'unsigned HS256': `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ id: '1', plan: 'pro', exp: 9999999999 })}.AAAA`,
        'empty value': '',
    }
    for (const [name, value] of Object.entries(forged)) {
        test(`cookie "${name}" is not a session`, async ({ page, baseURL }) => {
            await page.context().addCookies(
                SESSION_COOKIES.map(cookie => ({ name: cookie, value: value || 'x', url: baseURL! }))
            )
            for (const path of PROTECTED_API) expect((await page.request.get(path)).status(), path).toBe(401)
            await page.goto('/en/dashboard')
            await expect(page).toHaveURL(/\/en\/login/)
        })
    }

    test('tampering with a real token payload invalidates it', async ({ authed, baseURL }) => {
        const cookies = await authed.page.context().cookies()
        const real = cookies.find(c => SESSION_COOKIES.includes(c.name))
        test.skip(!real, 'session cookie not found')
        const parts = real!.value.split('.')
        // next-auth uses JWE (5 parts); flipping a char in the ciphertext must break decryption.
        const mid = Math.floor(parts.length / 2)
        parts[mid] = parts[mid].slice(0, -2) + (parts[mid].endsWith('AA') ? 'BB' : 'AA')
        await authed.page.context().addCookies([{ name: real!.name, value: parts.join('.'), url: baseURL! }])
        expect((await authed.page.request.get('/api/credits/usage')).status()).toBe(401)
    })
})

test.describe('secret-protected endpoints', () => {
    const endpoints: Array<[string, string]> = [
        ['GET', '/api/admin/credits-reset-status'],
        ['GET', '/api/cron/reset-credits'],
        ['GET', '/api/cron/viral-scan'],
        ['GET', '/api/cron/sync-global-trends'],
        ['POST', '/api/cron/cleanup-inactive'],
        ['GET', '/api/cron/cleanup-inactive'],
    ]
    const headers: Array<Record<string, string>> = [
        {},
        { authorization: 'Bearer ' },
        { authorization: 'Bearer undefined' },
        { authorization: 'Bearer null' },
        { authorization: 'Bearer secret' }, // cleanup-inactive falls back to 'secret' when CRON_SECRET unset
        { authorization: `Bearer ${'x'.repeat(10_000)}` },
        { 'x-cron-secret': '' },
    ]
    for (const [method, path] of endpoints) {
        test(`${method} ${path} rejects missing/guessable secrets`, async ({ request }) => {
            for (const h of headers) {
                const res = await request.fetch(path, { method, headers: h })
                expect([401, 403, 404, 405], `${JSON.stringify(h).slice(0, 40)} -> ${res.status()}`).toContain(res.status())
            }
        })
    }
})

test.describe('open redirect', () => {
    test('login ignores an off-site callbackUrl', async ({ page, loginPage, request }) => {
        const user = newUser()
        await signUpViaApi(request, user)
        let leaked = false
        await page.route('https://evil.example/**', route => {
            leaked = true
            return route.fulfill({ body: 'pwned' })
        })
        await loginPage.goto(`?callbackUrl=${encodeURIComponent('https://evil.example/phish')}`)
        await loginPage.login(user.email, user.password)
        await expect(page).toHaveURL(/localhost|127\.0\.0\.1/)
        expect(leaked, 'browser was sent to evil.example after login').toBe(false)
    })
})

test.describe('account abuse', () => {
    test('emails are case-insensitive: cannot register Foo@ and foo@ separately', async ({ request }) => {
        const user = newUser()
        await signUpViaApi(request, user)
        const dup = await request.post('/api/auth/signup', {
            data: { ...user, email: user.email.toUpperCase(), locale: 'en' },
        })
        expect(dup.status()).toBe(409)
    })

    test('mass assignment: plan/credits in signup body are ignored', async ({ page }) => {
        const user = newUser()
        const res = await page.request.post('/api/auth/signup', {
            data: { ...user, locale: 'en', plan: 'pro', credits_remaining: 999999, role: 'admin' },
        })
        expect(res.status()).toBe(201)
        await signInViaApi(page.request, user)
        const credits = await (await page.request.get('/api/credits/usage')).json()
        expect(credits.plan).toBe('free')
        expect(credits.remaining).toBeLessThanOrEqual(50)
    })

    test('bcrypt 72-byte truncation: a different tail must not authenticate', async ({ page, request }) => {
        const user = { ...newUser(), password: 'A'.repeat(72) + 'tail-one' }
        await signUpViaApi(request, user)
        await expect(signInViaApi(page.request, { ...user, password: 'A'.repeat(72) + 'tail-two' })).rejects.toThrow()
    })

    test('signup is throttled: a burst from one IP cannot farm free-credit accounts', async ({ playwright, baseURL }) => {
        const ctx = await playwright.request.newContext({
            baseURL,
            extraHTTPHeaders: { 'user-agent': BROWSER_UA, 'x-forwarded-for': `10.9.${randomUUID().slice(0, 4)}` },
        })
        const statuses: number[] = []
        for (let i = 0; i < 12; i++) {
            statuses.push((await ctx.post('/api/auth/signup', { data: { ...newUser(), locale: 'en' } })).status())
        }
        await ctx.dispose()
        expect(statuses, `statuses ${statuses.join(',')}`).toContain(429)
    })

    test('credit-grant URLs do not grant credits (?checkout=success)', async ({ authed }) => {
        const before = await (await authed.page.request.get('/api/credits/usage')).json()
        await authed.page.goto('/en/dashboard?checkout=success')
        const after = await (await authed.page.request.get('/api/credits/usage')).json()
        expect(after.remaining).toBe(before.remaining)
    })
})
