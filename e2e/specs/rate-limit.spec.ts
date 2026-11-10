import { test, expect } from '../support/fixtures'
import { BROWSER_UA } from '../support/ua'
import { createSignedInUser } from '../support/api'
import { randomUUID } from 'node:crypto'

const USER_LIMIT = 20
const PAGE_LIMIT = 10

test('per-user generate limit: request 21 gets 429 rate_limit with Retry-After', async ({ authed }) => {
    // Unknown tool => 404 after the limiter and before any credit/AI work, so the burst is free.
    const fire = () =>
        authed.page.request.post('/api/tools/generate', {
            data: { toolSlug: 'e2e-unknown-tool', input: { topic: 'x' }, locale: 'en' },
        })

    for (let i = 1; i <= USER_LIMIT; i++) {
        expect((await fire()).status(), `request ${i}`).toBe(404)
    }
    const limited = await fire()
    expect(limited.status()).toBe(429)
    expect((await limited.json()).error).toBe('rate_limit')
    expect(Number(limited.headers()['retry-after'])).toBeGreaterThan(0)
})

test('rate limit is per user, not global', async ({ authed, browser, baseURL }) => {
    for (let i = 0; i < USER_LIMIT; i++) {
        await authed.page.request.post('/api/tools/generate', {
            data: { toolSlug: 'e2e-unknown-tool', input: { topic: 'x' } },
        })
    }
    const other = await browser.newContext({ baseURL, userAgent: BROWSER_UA })
    const page = await other.newPage()
    await createSignedInUser(page)
    const res = await page.request.post('/api/tools/generate', {
        data: { toolSlug: 'e2e-unknown-tool', input: { topic: 'x' } },
    })
    expect(res.status()).toBe(404)
    await other.close()
})

test.describe('edge proxy', () => {
    test('referrer-less page requests are throttled after 10/min per IP', async ({ playwright, baseURL }) => {
        const ctx = await playwright.request.newContext({
            baseURL,
            extraHTTPHeaders: { 'user-agent': BROWSER_UA, 'x-forwarded-for': `10.${randomUUID().slice(0, 6)}` },
        })
        for (let i = 1; i <= PAGE_LIMIT; i++) {
            const res = await ctx.get('/en/terms', { maxRedirects: 0 })
            expect(res.status(), `request ${i}`).not.toBe(429)
        }
        expect((await ctx.get('/en/terms', { maxRedirects: 0 })).status()).toBe(429)
        await ctx.dispose()
    })

    test('requests with a referrer are not throttled by the page limiter', async ({ playwright, baseURL }) => {
        const ctx = await playwright.request.newContext({
            baseURL,
            extraHTTPHeaders: {
                'user-agent': BROWSER_UA,
                referer: `${baseURL}/`,
                'x-forwarded-for': `10.${randomUUID().slice(0, 6)}`,
            },
        })
        for (let i = 0; i < PAGE_LIMIT + 3; i++) {
            expect((await ctx.get('/en/terms', { maxRedirects: 0 })).status()).not.toBe(429)
        }
        await ctx.dispose()
    })

    for (const ua of ['curl/8.5.0', 'python-requests/2.31', 'HeadlessChrome/130']) {
        test(`suspicious user agent "${ua}" gets 403`, async ({ playwright, baseURL }) => {
            const ctx = await playwright.request.newContext({ baseURL, extraHTTPHeaders: { 'user-agent': ua } })
            expect((await ctx.get('/en/terms')).status()).toBe(403)
            await ctx.dispose()
        })
    }
})
