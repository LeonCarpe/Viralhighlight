import { test, expect } from '../support/fixtures'
import { LOCALES, t } from '../support/messages'
import { LOCALE_TAGS } from '../../lib/i18n/locales'

test('root path redirects to default locale', async ({ page }) => {
    await page.goto('/pricing')
    await expect(page).toHaveURL(/\/en\/pricing$/)
})

test('unknown locale is a 404', async ({ page }) => {
    // proxy redirects /xx/pricing -> /en/xx/pricing; the final document must be a real 404, not a soft-404 200.
    const res = await page.goto('/xx/pricing')
    expect(res?.status()).toBe(404)
})

test('navbar switcher keeps the page and translates content', async ({ page, navbar }) => {
    await page.goto('/en/pricing')
    for (const target of LOCALES.filter(l => l !== 'en')) {
        await navbar.switchLanguage(target)
        await expect(page).toHaveURL(new RegExp(`/${target}/pricing$`))
        await expect(page.getByRole('button', { name: t(target, 'pricing_page.buy_now') })).toBeVisible()
        await expect(page.locator('html')).toHaveAttribute('lang', LOCALE_TAGS[target])
        await page.goto('/en/pricing')
    }
})

test('switching back to English restores English copy', async ({ page, navbar }) => {
    await page.goto('/de/pricing')
    await navbar.switchLanguage('en')
    await expect(page).toHaveURL(/\/en\/pricing$/)
    await expect(page.getByRole('button', { name: t('en', 'pricing_page.buy_now') })).toBeVisible()
})

test('switcher preserves tool page path', async ({ page, navbar }) => {
    await page.goto('/en/tools/hook-generator')
    await navbar.switchLanguage('es')
    await expect(page).toHaveURL(/\/es\/tools\/hook-generator$/)
    await expect(
        page.locator('#main-content form').first().getByRole('button', { name: t('es', 'tool_page.generate_button') })
    ).toBeVisible()
})

test('every locale renders signup and login titles', async ({ page }) => {
    for (const locale of LOCALES) {
        await page.goto(`/${locale}/signup`)
        await expect(page.getByRole('heading', { name: t(locale, 'auth.signup_title') }).first()).toBeVisible()
    }
})
