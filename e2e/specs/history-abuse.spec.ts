// Adversarial probes for history storage and caching. Failures = suspected bugs.
import { test, expect } from '../support/fixtures'
import { HistoryPage } from '../pages/history-page'

const post = (page: import('@playwright/test').Page, data: unknown) => page.request.post('/api/history', { data })
const valid = (n: number) => ({ toolSlug: 'hook-generator', inputData: { topic: `topic-${n}` }, results: [`result-${n}`], locale: 'en', creditsUsed: 4 })

test('invalid history payloads are 400, not 200/500', async ({ authed }) => {
    for (const data of [{}, { toolSlug: 'hook-generator' }, { ...valid(1), results: 'not-an-array' }, { ...valid(1), toolSlug: 'x'.repeat(500) }, { ...valid(1), creditsUsed: -9999 }]) {
        const res = await post(authed.page, data)
        expect(res.status(), JSON.stringify(data).slice(0, 60)).toBe(400)
    }
})

test('clients cannot write arbitrary credits_used or giant rows', async ({ authed }) => {
    const res = await post(authed.page, { ...valid(1), results: ['y'.repeat(2_000_000)] })
    expect(res.status(), 'multi-MB history row accepted').toBeGreaterThanOrEqual(400)
})

test('history only keeps 50 rows per user', async ({ authed }) => {
    for (let i = 0; i < 55; i++) await post(authed.page, valid(i))
    const rows = (await (await authed.page.request.get('/api/history')).json()).history as unknown[]
    expect(rows.length).toBeLessThanOrEqual(50)
})

test('history page shows a generation saved after the first visit (no 60s stale cache)', async ({ authed }) => {
    const history = new HistoryPage(authed.page, 'en')
    await history.goto()
    await expect(history.emptyState).toBeVisible()
    await post(authed.page, valid(42))
    await history.goto()
    await expect(authed.page.getByText('result-42')).toBeVisible()
})

test('stored HTML in history renders inert', async ({ authed }) => {
    const { page } = authed
    await post(page, { ...valid(7), inputData: { topic: '<img src=x onerror=window.__xss=1>' }, results: ['<script>window.__xss=1</script>'] })
    await new HistoryPage(page, 'en').goto()
    await expect(page.getByText('<script>window.__xss=1</script>')).toBeVisible()
    expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined()
})

test('one user cannot read another user history', async ({ authed, browser, baseURL }) => {
    await post(authed.page, { ...valid(1), results: ['PRIVATE-MARKER'] })
    const other = await browser.newContext({ baseURL, userAgent: (await authed.page.evaluate(() => navigator.userAgent)) })
    const page = await other.newPage()
    const { createSignedInUser } = await import('../support/api')
    await createSignedInUser(page)
    const body = JSON.stringify(await (await page.request.get('/api/history')).json())
    expect(body).not.toContain('PRIVATE-MARKER')
    await other.close()
})
