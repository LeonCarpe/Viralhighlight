import { test, expect } from '../support/fixtures'
import { PricingPage } from '../pages/pricing-page'
import { t } from '../support/messages'

const CREDIT_PACK_PRICE_ID = 'price_1T9UC00W42iTwDzWOmMcGDp0'

test('anonymous buyer is sent to signup', async ({ page }) => {
    const pricing = new PricingPage(page, 'en')
    await pricing.goto()
    await pricing.buyButton.click()
    await expect(page).toHaveURL(/\/en\/signup/)
})

test('signed-in buyer posts the credit pack price and follows the checkout url', async ({ authed, baseURL }) => {
    const { page } = authed
    let payload: Record<string, unknown> = {}
    await page.route('**/api/stripe/checkout', async route => {
        payload = route.request().postDataJSON() as Record<string, unknown>
        await route.fulfill({
            contentType: 'application/json',
            body: JSON.stringify({ url: `${baseURL}/en/dashboard?checkout=success` }),
        })
    })
    const pricing = new PricingPage(page, 'en')
    await pricing.goto()
    await pricing.buyButton.click()
    await expect(page).toHaveURL(/\/en\/dashboard\?checkout=success/)
    expect(payload).toMatchObject({ priceId: CREDIT_PACK_PRICE_ID, locale: 'en' })
})

test('checkout failure surfaces an error toast and re-enables the button', async ({ authed }) => {
    const { page } = authed
    await page.route('**/api/stripe/checkout', route =>
        route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ error: 'boom' }) })
    )
    const pricing = new PricingPage(page, 'en')
    await pricing.goto()
    await pricing.buyButton.click()
    await expect(page.locator('[data-sonner-toast]')).toContainText(t('en', 'pricing_page.failed_to_process_payment'))
    await expect(pricing.buyButton).toBeEnabled()
})

test('stripe endpoints reject anonymous callers', async ({ request }) => {
    for (const path of ['/api/stripe/checkout', '/api/stripe/portal']) {
        const res = await request.post(path, { data: { priceId: CREDIT_PACK_PRICE_ID, locale: 'en' } })
        expect(res.status(), path).toBe(401)
    }
})

test('webhook rejects unsigned payloads', async ({ request }) => {
    const res = await request.post('/api/stripe/webhook', { data: { type: 'checkout.session.completed' } })
    expect(res.status()).toBeGreaterThanOrEqual(400)
    expect(res.status()).toBeLessThan(500)
})

test.describe('live Stripe (test mode)', () => {
    test.skip(!process.env.E2E_STRIPE_LIVE, 'set E2E_STRIPE_LIVE=1 with Stripe test keys to run')

    test('real checkout session url points at checkout.stripe.com', async ({ authed }) => {
        const res = await authed.page.request.post('/api/stripe/checkout', {
            data: { priceId: CREDIT_PACK_PRICE_ID, locale: 'en' },
        })
        expect(res.ok()).toBeTruthy()
        expect((await res.json()).url).toMatch(/^https:\/\/checkout\.stripe\.com\//)
    })
})
