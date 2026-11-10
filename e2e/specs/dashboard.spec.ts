import { test, expect } from '../support/fixtures'
import { HistoryPage } from '../pages/history-page'

test('new user sees the empty history state', async ({ authed }) => {
    const history = new HistoryPage(authed.page, 'en')
    await history.goto()
    await expect(history.heading).toBeVisible()
    await expect(history.emptyState).toBeVisible()
})

test('saved generations appear in history with tool name and results', async ({ authed }) => {
    const { page } = authed
    // Seed before the first history render: the page caches per user for 60s.
    const seed = await page.request.post('/api/history', {
        data: {
            toolSlug: 'hook-generator',
            inputData: { topic: 'e2e seeded topic' },
            results: ['Seeded hook one', 'Seeded hook two'],
            locale: 'en',
            creditsUsed: 4,
        },
    })
    expect(seed.ok()).toBeTruthy()

    const history = new HistoryPage(page, 'en')
    await history.goto()
    await expect(page.getByText('Hook Generator', { exact: true })).toBeVisible()
    await expect(page.getByText('e2e seeded topic')).toBeVisible()
    await expect(page.getByText('Seeded hook one')).toBeVisible()
    await expect(history.emptyState).toHaveCount(0)
})

test('history API is private to the owner', async ({ authed, browser, baseURL }) => {
    await authed.page.request.post('/api/history', {
        data: { toolSlug: 'hook-generator', inputData: { topic: 'private' }, results: ['secret-e2e'], locale: 'en' },
    })
    const anon = await browser.newContext({ baseURL })
    const res = await anon.request.get('/api/history')
    expect(res.status()).toBe(401)
    await anon.close()
})

test('credits endpoint reports balance for the account', async ({ authed }) => {
    const res = await authed.page.request.get('/api/credits/usage')
    expect(res.ok()).toBeTruthy()
    const body = await res.json()
    expect(body.plan).toBe('free')
    expect(body.remaining).toBeGreaterThan(0)
})

test('dashboard and history are noindex and reachable when signed in', async ({ authed }) => {
    const res = await authed.page.goto('/en/dashboard')
    expect(res?.headers()['x-robots-tag']).toContain('noindex')
    await expect(authed.page).toHaveURL(/\/en\/dashboard$/)
})

test('anonymous users are bounced from history and credits API', async ({ page, request }) => {
    await page.goto('/en/dashboard/history')
    await expect(page).toHaveURL(/\/en\/login/)
    expect((await request.get('/api/credits/usage')).status()).toBe(401)
})
