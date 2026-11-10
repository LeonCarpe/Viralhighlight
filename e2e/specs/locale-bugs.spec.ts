// Adversarial locale probes. Failures = suspected bugs (mixed-language chrome, wrong-locale links, stale content).
import { test, expect } from '../support/fixtures'
import { LOCALES, t, type Locale } from '../support/messages'
import { mockGenerate } from '../support/mocks'
import { ToolPage } from '../pages/tool-page'

const PAGES = ['', '/tools', '/pricing', '/login', '/signup', '/tools/hook-generator', '/tools/script-generator', '/blog']
const NON_EN = LOCALES.filter(l => l !== 'en')

test.describe('no foreign-locale links or chrome', () => {
    for (const path of PAGES) {
        test(`internal links on ${path || '/'} stay in the page locale`, async ({ page }) => {
            for (const locale of NON_EN) {
                await page.goto(`/${locale}${path}`)
                const hrefs = await page.locator('a[href^="/"]').evaluateAll(as => as.map(a => a.getAttribute('href') ?? ''))
                const wrong = hrefs.filter(h => !h.startsWith('/api') && !h.startsWith('/_next') && !h.startsWith(`/${locale}`) && !/\.\w+$/.test(h) && !h.startsWith('//'))
                expect(wrong, `${locale}${path}: links leaving the locale`).toEqual([])
            }
        })
    }

    test('navbar copy on tool pages is translated', async ({ page }) => {
        for (const locale of NON_EN) {
            await page.goto(`/${locale}/tools/hook-generator`)
            await expect(page.locator('header').getByText(t(locale, 'nav.login'), { exact: true }).first(), `${locale} navbar`).toBeVisible()
        }
    })
})

test('every locale: the primary page heading is not the English string', async ({ page }) => {
    const english = t('en', 'pricing_page.buy_now')
    for (const locale of NON_EN) {
        const translated = t(locale, 'pricing_page.buy_now')
        test.skip(translated === english, `${locale} reuses the English string`)
        await page.goto(`/${locale}/pricing`)
        await expect(page.getByRole('button', { name: translated })).toBeVisible()
        await expect(page.getByRole('button', { name: english, exact: true })).toHaveCount(0)
    }
})

test('soft 404: unknown paths return a real 404 status', async ({ page }) => {
    for (const path of ['/en/zzz-nonsense', '/es/tools/does-not-exist-e2e', '/en/blog/does-not-exist-e2e']) {
        const res = await page.goto(path)
        expect(res?.status(), path).toBe(404)
    }
})

test('browser back after a language switch restores the previous locale content', async ({ page, navbar }) => {
    await page.goto('/en/pricing')
    await navbar.switchLanguage('de')
    await expect(page).toHaveURL(/\/de\/pricing/)
    await page.goBack()
    await expect(page).toHaveURL(/\/en\/pricing/)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.getByRole('button', { name: t('en', 'pricing_page.buy_now') })).toBeVisible()
})

test('rapid locale ping-pong leaves URL, <html lang> and copy consistent', async ({ page, navbar }) => {
    await page.goto('/en/pricing')
    const sequence: Locale[] = ['es', 'fr', 'en', 'de', 'es']
    for (const l of sequence) await navbar.switchLanguage(l)
    const last = sequence[sequence.length - 1]
    await expect(page).toHaveURL(new RegExp(`/${last}/pricing$`))
    await expect(page.getByRole('button', { name: t(last, 'pricing_page.buy_now') })).toBeVisible()
})

test('switching language on a tool page makes the next generation use the new locale', async ({ page, navbar }) => {
    const { calls } = await mockGenerate(page)
    await page.goto('/en/tools/hook-generator')
    await navbar.switchLanguage('fr')
    const tool = new ToolPage(page, 'fr', 'hook-generator')
    await expect(tool.form).toBeVisible()
    await tool.fillPrimaryField('cuisine')
    await tool.generate()
    await expect(tool.resultsHeading()).toBeVisible()
    expect(calls[0].locale).toBe('fr')
})

test('same URL fetched in two locales never leaks the other locale (cache poisoning)', async ({ request }) => {
    for (let round = 0; round < 3; round++) {
        for (const locale of ['es', 'en', 'de'] as const) {
            const html = await (await request.get(`/${locale}/pricing`)).text()
            expect(html, `${locale} round ${round}`).toContain(t(locale, 'pricing_page.buy_now'))
        }
    }
})

test('Accept-Language / cookie cannot make /<locale>/ serve a different locale', async ({ browser, baseURL }) => {
    const ctx = await browser.newContext({ baseURL, locale: 'ja-JP', extraHTTPHeaders: { 'Accept-Language': 'ja,de;q=0.5' } })
    await ctx.addCookies([{ name: 'NEXT_LOCALE', value: 'de', url: baseURL! }])
    const page = await ctx.newPage()
    await page.goto('/es/pricing')
    await expect(page).toHaveURL(/\/es\/pricing/)
    await expect(page.getByRole('button', { name: t('es', 'pricing_page.buy_now') })).toBeVisible()
    await ctx.close()
})

test('translation files have no missing keys vs English (mixed-language fallback)', async () => {
    const flat = (o: unknown, p = ''): string[] =>
        o && typeof o === 'object' ? Object.entries(o).flatMap(([k, v]) => flat(v, p ? `${p}.${k}` : k)) : [p]
    const { readFileSync } = await import('node:fs')
    const load = (l: string) => JSON.parse(readFileSync(`messages/${l}.json`, 'utf8'))
    const en = new Set(flat(load('en')))
    for (const l of NON_EN) {
        const have = new Set(flat(load(l)))
        const missing = [...en].filter(k => !have.has(k))
        expect(missing.slice(0, 10), `${l} is missing ${missing.length} keys`).toEqual([])
    }
})
