// Adversarial payment probes. Failures = suspected bugs.
import { test, expect } from '../support/fixtures'

const CHECKOUT = '/api/stripe/checkout'

test.describe('checkout input hardening (authenticated)', () => {
    test('arbitrary priceId is rejected with 4xx, never forwarded to Stripe', async ({ authed }) => {
        const res = await authed.page.request.post(CHECKOUT, { data: { priceId: 'price_attacker_cheap', locale: 'en' } })
        expect(res.status()).toBeGreaterThanOrEqual(400)
        expect(res.status(), 'unvalidated priceId should be 400, not an unhandled 500').toBeLessThan(500)
    })

    test('missing priceId is a 400', async ({ authed }) => {
        const res = await authed.page.request.post(CHECKOUT, { data: { locale: 'en' } })
        expect(res.status()).toBe(400)
    })

    test('empty / non-JSON body is a 400, not a 500', async ({ authed }) => {
        for (const data of ['', 'not json', 'null']) {
            const res = await authed.page.request.post(CHECKOUT, { headers: { 'content-type': 'application/json' }, data: Buffer.from(data) })
            expect(res.status(), `body ${JSON.stringify(data)}`).toBe(400)
        }
    })

    test('locale is validated before being interpolated into redirect URLs', async ({ authed }) => {
        for (const locale of ['../../evil', '@evil.example', 'en/../../x', { a: 1 }]) {
            const res = await authed.page.request.post(CHECKOUT, {
                data: { priceId: 'price_1T9UC00W42iTwDzWOmMcGDp0', locale },
            })
            expect(res.status(), JSON.stringify(locale)).toBe(400)
        }
    })

    test('portal without a billing account is a clean 400', async ({ authed }) => {
        const res = await authed.page.request.post('/api/stripe/portal', { data: { locale: 'en' } })
        expect(res.status()).toBe(400)
    })
})

test.describe('webhook', () => {
    const event = { id: 'evt_e2e', type: 'checkout.session.completed', data: { object: { id: 'cs_e2e', payment_status: 'paid', metadata: { userId: 'x', kind: 'credit_pack' } } } }

    test('unsigned, mis-signed and replayed events are all 400', async ({ request }) => {
        const attempts: Array<Record<string, string>> = [
            {},
            { 'stripe-signature': '' },
            { 'stripe-signature': 't=1,v1=deadbeef' },
            { 'stripe-signature': `t=${Math.floor(Date.now() / 1000) - 86_400},v1=${'0'.repeat(64)}` },
        ]
        for (const headers of attempts) {
            const res = await request.post('/api/stripe/webhook', { headers, data: event })
            expect(res.status(), JSON.stringify(headers)).toBe(400)
        }
    })

    test('a forged credit-pack event cannot grant credits', async ({ authed, request }) => {
        const me = await (await authed.page.request.get('/api/credits/usage')).json()
        await request.post('/api/stripe/webhook', { headers: { 'stripe-signature': 't=1,v1=00' }, data: event })
        const after = await (await authed.page.request.get('/api/credits/usage')).json()
        expect(after.remaining).toBe(me.remaining)
    })
})
