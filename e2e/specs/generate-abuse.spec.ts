// Adversarial probes against /api/tools/generate, /api/history and the limiters. Failures = suspected bugs.
// All generate probes use an unknown tool slug or invalid input so they never reach the paid AI call.
import { randomUUID } from 'node:crypto'
import { test, expect } from '../support/fixtures'
import { BROWSER_UA } from '../support/ua'
import { mockGenerate } from '../support/mocks'
import { ToolPage } from '../pages/tool-page'

const GENERATE = '/api/tools/generate'
const json = { 'content-type': 'application/json' }

test.describe('malformed bodies never 500', () => {
    const bodies: Array<[string, string]> = [
        ['JSON null', 'null'],
        ['JSON array', '[]'],
        ['JSON number', '42'],
        ['JSON string', '"x"'],
        ['empty body', ''],
        ['truncated JSON', '{"toolSlug":"hook-generator","input":{'],
    ]
    for (const [name, raw] of bodies) {
        test(`${name} -> 400`, async ({ authed }) => {
            const res = await authed.page.request.post(GENERATE, { headers: json, data: Buffer.from(raw) })
            expect(res.status()).toBe(400)
        })
    }

    test('input must be an object: string/number/array/bool -> 400', async ({ authed }) => {
        for (const input of ['just a string', 7, ['a', 'b'], true]) {
            const res = await authed.page.request.post(GENERATE, { data: { toolSlug: 'e2e-unknown', input, locale: 'en' } })
            expect(res.status(), JSON.stringify(input)).toBe(400)
        }
    })

    test('non-string toolSlug / locale types -> 400', async ({ authed }) => {
        for (const toolSlug of [123, ['hook-generator'], { a: 1 }, true]) {
            const res = await authed.page.request.post(GENERATE, { data: { toolSlug, input: { topic: 'x' }, locale: 'en' } })
            expect(res.status(), JSON.stringify(toolSlug)).toBe(400)
        }
        for (const locale of [{ a: 1 }, ['en'], 1, 'EN', 'en\u0000']) {
            const res = await authed.page.request.post(GENERATE, { data: { toolSlug: 'e2e-unknown', input: { topic: 'x' }, locale } })
            expect(res.status(), JSON.stringify(locale)).toBe(400)
        }
    })

    test('oversized payloads: 10KB+ body -> 413, huge field -> 400, deep nesting does not 500', async ({ authed }) => {
        const big = await authed.page.request.post(GENERATE, { data: { toolSlug: 'e2e-unknown', input: { topic: 'x'.repeat(20_000) } } })
        expect(big.status()).toBe(413)
        const manyKeys = Object.fromEntries(Array.from({ length: 400 }, (_, i) => [`k${i}`, 'v']))
        expect((await authed.page.request.post(GENERATE, { data: { toolSlug: 'e2e-unknown', input: manyKeys } })).status()).toBeLessThan(500)
        let nested: unknown = 'leaf'
        for (let i = 0; i < 500; i++) nested = { n: nested }
        expect((await authed.page.request.post(GENERATE, { data: { toolSlug: 'e2e-unknown', input: nested } })).status()).toBeLessThan(500)
    })

    test('prototype-pollution keys in input are harmless', async ({ authed }) => {
        const res = await authed.page.request.post(GENERATE, {
            headers: json,
            data: '{"toolSlug":"e2e-unknown","input":{"__proto__":{"isAdmin":true},"constructor":{"prototype":{"x":1}}},"locale":"en"}',
        })
        expect(res.status()).toBeLessThan(500)
    })

    test('empty/whitespace input must be rejected before credits are spent', async ({ authed }) => {
        const before = (await (await authed.page.request.get('/api/credits/usage')).json()).remaining
        const res = await authed.page.request.post(GENERATE, { data: { toolSlug: 'hook-generator', input: { topic: '   ' }, locale: 'en' } })
        expect(res.status(), 'blank topic should be a 400').toBe(400)
        const after = (await (await authed.page.request.get('/api/credits/usage')).json()).remaining
        expect(after).toBe(before)
    })
})

test.describe('CSRF origin check', () => {
    test('foreign Origin is 403', async ({ authed }) => {
        const res = await authed.page.request.post(GENERATE, {
            headers: { origin: 'https://evil.example' },
            data: { toolSlug: 'e2e-unknown', input: { topic: 'x' } },
        })
        expect(res.status()).toBe(403)
    })
    test('lookalike Origin (suffix/prefix match) is 403', async ({ authed }) => {
        for (const origin of ['https://viralhighlight.com.evil.example', 'http://localhost:3000.evil.example', 'null']) {
            const res = await authed.page.request.post(GENERATE, { headers: { origin }, data: { toolSlug: 'e2e-unknown', input: { topic: 'x' } } })
            expect(res.status(), origin).toBe(403)
        }
    })
})

test.describe('limiter evasion and races', () => {
    test('40 concurrent requests: exactly 20 pass the per-user limiter', async ({ authed }) => {
        const responses = await Promise.all(
            Array.from({ length: 40 }, () =>
                authed.page.request.post(GENERATE, { data: { toolSlug: 'e2e-unknown', input: { topic: 'x' }, locale: 'en' } })
            )
        )
        const statuses = responses.map(r => r.status())
        expect(statuses.filter(s => s === 404)).toHaveLength(20)
        expect(statuses.filter(s => s === 429)).toHaveLength(20)
    })

    test('rate limit cannot be dodged by changing locale/Origin/User-Agent/XFF headers', async ({ authed }) => {
        const statuses: number[] = []
        for (let i = 0; i < 30; i++) {
            const res = await authed.page.request.post(GENERATE, {
                headers: { 'x-forwarded-for': `203.0.113.${i}`, 'user-agent': `${BROWSER_UA} v${i}` },
                data: { toolSlug: 'e2e-unknown', input: { topic: `t${i}` }, locale: i % 2 ? 'en' : 'es' },
            })
            statuses.push(res.status())
        }
        expect(statuses).toContain(429)
    })

    // Guest path: unknown tool => no AI cost. checkGuestLimit is SELECT-then-INSERT, so parallel callers can all pass.
    test('guest lifetime allowance is atomic under concurrency', async ({ playwright, baseURL }) => {
        const ip = `198.51.100.${Math.floor(Math.random() * 250)}.${randomUUID().slice(0, 4)}`
        const ctx = await playwright.request.newContext({ baseURL, extraHTTPHeaders: { 'user-agent': BROWSER_UA, 'x-forwarded-for': ip } })
        const res = await Promise.all(
            Array.from({ length: 10 }, () => ctx.post(GENERATE, { data: { toolSlug: 'e2e-unknown', input: { topic: 'x' }, locale: 'en' } }))
        )
        await ctx.dispose()
        const allowed = res.filter(r => r.status() !== 429).length
        expect(allowed, 'guest allowance must be consumed exactly once').toBe(1)
    })

    test('guest limit cannot be reset by spoofing X-Forwarded-For', async ({ playwright, baseURL }) => {
        const statuses: number[] = []
        for (let i = 0; i < 6; i++) {
            const ctx = await playwright.request.newContext({
                baseURL,
                extraHTTPHeaders: { 'user-agent': BROWSER_UA, 'x-forwarded-for': `192.0.2.${randomUUID().slice(0, 6)}` },
            })
            statuses.push((await ctx.post(GENERATE, { data: { toolSlug: 'e2e-unknown', input: { topic: 'x' } } })).status())
            await ctx.dispose()
        }
        expect(statuses, 'every spoofed IP got a fresh free generation').toContain(429)
    })

    test('page limiter cannot be bypassed with an arbitrary Referer', async ({ playwright, baseURL }) => {
        const ctx = await playwright.request.newContext({
            baseURL,
            extraHTTPHeaders: { 'user-agent': BROWSER_UA, referer: 'https://evil.example/', 'x-forwarded-for': `10.7.${randomUUID().slice(0, 4)}` },
        })
        const statuses: number[] = []
        for (let i = 0; i < 25; i++) statuses.push((await ctx.get('/en/terms', { maxRedirects: 0 })).status())
        await ctx.dispose()
        expect(statuses).toContain(429)
    })

    test('page limiter cannot be bypassed by rotating X-Forwarded-For', async ({ playwright, baseURL }) => {
        const ctx = await playwright.request.newContext({ baseURL, extraHTTPHeaders: { 'user-agent': BROWSER_UA } })
        const statuses: number[] = []
        for (let i = 0; i < 25; i++) {
            statuses.push((await ctx.get('/en/terms', { maxRedirects: 0, headers: { 'x-forwarded-for': `10.8.0.${i}` } })).status())
        }
        await ctx.dispose()
        expect(statuses).toContain(429)
    })
})

test.describe('double submit', () => {
    test('two synchronous submits fire exactly one generation request (no double charge)', async ({ page }) => {
        const { calls } = await mockGenerate(page)
        const tool = new ToolPage(page, 'en', 'hook-generator')
        await tool.goto()
        await tool.fillPrimaryField('double click me')
        await tool.form.evaluate((f: HTMLFormElement) => {
            f.requestSubmit()
            f.requestSubmit()
        })
        await expect(tool.resultsHeading()).toBeVisible()
        expect(calls).toHaveLength(1)
    })

    test('rapid double click on Generate fires one request', async ({ page }) => {
        const { calls } = await mockGenerate(page)
        const tool = new ToolPage(page, 'en', 'hook-generator')
        await tool.goto()
        await tool.fillPrimaryField('double click me')
        await tool.form.locator('button[type="submit"]').dblclick()
        await expect(tool.resultsHeading()).toBeVisible()
        expect(calls).toHaveLength(1)
    })

    test('stale response from a slow request must not overwrite a newer result', async ({ page }) => {
        let n = 0
        await page.route('**/api/tools/generate', async route => {
            const mine = ++n
            if (mine === 1) await new Promise(r => setTimeout(r, 1500))
            await route.fulfill({ contentType: 'application/json', body: JSON.stringify({ items: [`response-${mine}`] }) })
        })
        const tool = new ToolPage(page, 'en', 'hook-generator')
        await tool.goto()
        await tool.fillPrimaryField('race')
        await tool.form.evaluate((f: HTMLFormElement) => {
            f.requestSubmit()
            f.requestSubmit()
        })
        await expect(tool.main.getByText(/response-\d/)).toBeVisible()
        await expect.poll(() => n).toBe(n) // settle
        await expect(tool.main.getByText('response-2')).toBeVisible()
        await expect(tool.main.getByText('response-1')).toHaveCount(0)
    })
})

test.describe('UI edge inputs', () => {
    test('whitespace-only topic cannot submit', async ({ page }) => {
        const { calls } = await mockGenerate(page)
        const tool = new ToolPage(page, 'en', 'hook-generator')
        await tool.goto()
        await tool.fillPrimaryField('     ')
        await expect(tool.form.locator('button[type="submit"]')).toBeDisabled()
        expect(calls).toHaveLength(0)
    })

    test('50k-char paste shows an error and no page exception', async ({ page }) => {
        const errors: string[] = []
        page.on('pageerror', e => errors.push(e.message))
        const tool = new ToolPage(page, 'en', 'hook-generator')
        await tool.goto()
        await tool.fillPrimaryField('x'.repeat(50_000))
        await tool.generate()
        await expect(tool.alert).toBeVisible()
        await expect(tool.resultsHeading()).toHaveCount(0)
        expect(errors).toEqual([])
    })

    test('server returning HTML (502) or non-JSON does not break the page', async ({ page }) => {
        const errors: string[] = []
        page.on('pageerror', e => errors.push(e.message))
        await page.route('**/api/tools/generate', route => route.fulfill({ status: 502, contentType: 'text/html', body: '<h1>Bad gateway</h1>' }))
        const tool = new ToolPage(page, 'en', 'hook-generator')
        await tool.goto()
        await tool.fillPrimaryField('x')
        await tool.generate()
        await expect(tool.alert).toBeVisible()
        await expect(tool.form.locator('button[type="submit"]')).toBeEnabled()
        expect(errors).toEqual([])
    })

    test('results containing HTML render as text (no XSS)', async ({ page }) => {
        await mockGenerate(page, { body: { items: ['<img src=x onerror="window.__xss=1">', '<script>window.__xss=1</script>'] } })
        const tool = new ToolPage(page, 'en', 'hook-generator')
        await tool.goto()
        await tool.fillPrimaryField('x')
        await tool.generate()
        await expect(tool.resultsHeading()).toBeVisible()
        expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined()
    })
})
