import { POST } from '@/app/api/stripe/webhook/route'
import { stripe } from '@/lib/stripe'
import { sql } from '@/lib/db'
import { testDb, resetTestDb, createTestUser } from '../lib/db.mock'
import type Stripe from 'stripe'

jest.mock('@/lib/stripe')
jest.mock('@/lib/db')

describe('/api/stripe/webhook', () => {
    beforeEach(() => {
        resetTestDb()
        jest.clearAllMocks()
    })

    describe('Signature Verification', () => {
        it('returns 400 when stripe-signature header is missing', async () => {
            const request = new Request('http://localhost:3000/api/stripe/webhook', {
                method: 'POST',
                body: '{}',
            })

            const response = await POST(request as any)
            expect(response.status).toBe(400)
            expect(await response.json()).toEqual({ error: 'Missing stripe-signature header' })
        })

        it('returns 400 when signature is invalid', async () => {
            ;(stripe.webhooks.constructEvent as jest.Mock).mockImplementation(() => {
                throw new Error('Signature verification failed')
            })

            const request = new Request('http://localhost:3000/api/stripe/webhook', {
                method: 'POST',
                headers: { 'stripe-signature': 'invalid-sig' },
                body: '{}',
            })

            const response = await POST(request as any)
            expect(response.status).toBe(400)
            expect(await response.json()).toHaveProperty('error')
        })
    })

    describe('checkout.session.completed event', () => {
        it('grants credit pack for payment mode sessions', async () => {
            const user = createTestUser()
            const event: Stripe.Event = {
                id: 'evt_test',
                object: 'event',
                type: 'checkout.session.completed',
                data: {
                    object: {
                        id: 'cs_test',
                        mode: 'payment',
                        payment_status: 'paid',
                        metadata: { userId: user.id, kind: 'credit_pack' },
                    },
                },
            } as any

            ;(stripe.webhooks.constructEvent as jest.Mock).mockReturnValue(event)
            ;(sql as jest.Mock)
                .mockResolvedValueOnce([{ user_id: user.id }]) // INSERT credit_pack_purchases
                .mockResolvedValueOnce([{ id: user.id }]) // UPDATE users

            const request = new Request('http://localhost:3000/api/stripe/webhook', {
                method: 'POST',
                headers: { 'stripe-signature': 'valid-sig' },
                body: JSON.stringify(event),
            })

            const response = await POST(request as any)
            expect(response.status).toBe(200)
            expect(await response.json()).toEqual({ received: true })

            // Verify credit pack was granted
            const insertCall = (sql as jest.Mock).mock.calls.find((call: any) =>
                call[0]?.includes('INSERT INTO credit_pack_purchases')
            )
            expect(insertCall).toBeDefined()
        })

        it('skips credit pack grant if session payment is not paid', async () => {
            const user = createTestUser()
            const event: Stripe.Event = {
                id: 'evt_test',
                object: 'event',
                type: 'checkout.session.completed',
                data: {
                    object: {
                        id: 'cs_test',
                        mode: 'payment',
                        payment_status: 'unpaid',
                        metadata: { userId: user.id, kind: 'credit_pack' },
                    },
                },
            } as any

            ;(stripe.webhooks.constructEvent as jest.Mock).mockReturnValue(event)

            const request = new Request('http://localhost:3000/api/stripe/webhook', {
                method: 'POST',
                headers: { 'stripe-signature': 'valid-sig' },
                body: JSON.stringify(event),
            })

            const response = await POST(request as any)
            expect(response.status).toBe(200)

            // Verify no credit pack was granted
            const insertCall = (sql as jest.Mock).mock.calls.find((call: any) =>
                call[0]?.includes('INSERT INTO credit_pack_purchases')
            )
            expect(insertCall).toBeUndefined()
        })

        it('syncs subscription on subscription mode session', async () => {
            const user = createTestUser()
            const subscriptionId = 'sub_test_123'

            const event: Stripe.Event = {
                id: 'evt_test',
                object: 'event',
                type: 'checkout.session.completed',
                data: {
                    object: {
                        id: 'cs_test',
                        mode: 'subscription',
                        subscription: subscriptionId,
                    },
                },
            } as any

            ;(stripe.webhooks.constructEvent as jest.Mock).mockReturnValue(event)
            ;(stripe.subscriptions.retrieve as jest.Mock).mockResolvedValue({
                id: subscriptionId,
                customer: user.stripe_customer_id || 'cus_test',
                status: 'active',
                current_period_start: Math.floor(Date.now() / 1000),
                current_period_end: Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60,
                metadata: { userId: user.id },
            })
            ;(sql as jest.Mock)
                .mockResolvedValueOnce([user]) // resolveUserId
                .mockResolvedValueOnce(undefined) // INSERT subscription
                .mockResolvedValueOnce(undefined) // UPDATE users

            const request = new Request('http://localhost:3000/api/stripe/webhook', {
                method: 'POST',
                headers: { 'stripe-signature': 'valid-sig' },
                body: JSON.stringify(event),
            })

            const response = await POST(request as any)
            expect(response.status).toBe(200)

            // Verify subscription was synced
            const subscriptionCall = (sql as jest.Mock).mock.calls.find((call: any) =>
                call[0]?.includes('INSERT INTO subscriptions')
            )
            expect(subscriptionCall).toBeDefined()
        })
    })

    describe('customer.subscription.updated event', () => {
        it('updates user plan when subscription becomes active', async () => {
            const user = createTestUser({ plan: 'free' })
            const subscriptionId = 'sub_test_active'

            const event: Stripe.Event = {
                id: 'evt_test',
                object: 'event',
                type: 'customer.subscription.updated',
                data: {
                    object: {
                        id: subscriptionId,
                        customer: 'cus_test',
                        status: 'active',
                        current_period_start: Math.floor(Date.now() / 1000),
                        current_period_end: Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60,
                        metadata: { userId: user.id },
                    },
                },
            } as any

            ;(stripe.webhooks.constructEvent as jest.Mock).mockReturnValue(event)
            ;(stripe.subscriptions.retrieve as jest.Mock).mockResolvedValue(event.data.object)
            ;(sql as jest.Mock)
                .mockResolvedValueOnce([user]) // resolveUserId
                .mockResolvedValueOnce(undefined) // INSERT subscription
                .mockResolvedValueOnce(undefined) // UPDATE users to pro

            const request = new Request('http://localhost:3000/api/stripe/webhook', {
                method: 'POST',
                headers: { 'stripe-signature': 'valid-sig' },
                body: JSON.stringify(event),
            })

            const response = await POST(request as any)
            expect(response.status).toBe(200)

            // Verify plan was updated
            const updateCall = (sql as jest.Mock).mock.calls.find((call: any) => call[0]?.includes("plan = 'pro'"))
            expect(updateCall).toBeDefined()
        })

        it('updates user plan to free when subscription is canceled', async () => {
            const user = createTestUser({ plan: 'pro' })
            const subscriptionId = 'sub_test_canceled'

            const event: Stripe.Event = {
                id: 'evt_test',
                object: 'event',
                type: 'customer.subscription.updated',
                data: {
                    object: {
                        id: subscriptionId,
                        customer: 'cus_test',
                        status: 'canceled',
                        current_period_start: Math.floor(Date.now() / 1000),
                        current_period_end: Math.floor(Date.now() / 1000),
                        metadata: { userId: user.id },
                    },
                },
            } as any

            ;(stripe.webhooks.constructEvent as jest.Mock).mockReturnValue(event)
            ;(stripe.subscriptions.retrieve as jest.Mock).mockResolvedValue(event.data.object)
            ;(sql as jest.Mock)
                .mockResolvedValueOnce([user]) // resolveUserId
                .mockResolvedValueOnce(undefined) // INSERT subscription
                .mockResolvedValueOnce(undefined) // UPDATE users to free

            const request = new Request('http://localhost:3000/api/stripe/webhook', {
                method: 'POST',
                headers: { 'stripe-signature': 'valid-sig' },
                body: JSON.stringify(event),
            })

            const response = await POST(request as any)
            expect(response.status).toBe(200)

            // Verify plan was updated to free
            const updateCall = (sql as jest.Mock).mock.calls.find((call: any) => call[0]?.includes("plan = 'free'"))
            expect(updateCall).toBeDefined()
        })
    })

    describe('customer.subscription.deleted event', () => {
        it('downgrades user to free plan', async () => {
            const user = createTestUser({ plan: 'pro' })
            const subscriptionId = 'sub_test_deleted'

            const event: Stripe.Event = {
                id: 'evt_test',
                object: 'event',
                type: 'customer.subscription.deleted',
                data: {
                    object: {
                        id: subscriptionId,
                        customer: 'cus_test',
                        status: 'canceled',
                        current_period_start: Math.floor(Date.now() / 1000),
                        current_period_end: Math.floor(Date.now() / 1000),
                        metadata: { userId: user.id },
                    },
                },
            } as any

            ;(stripe.webhooks.constructEvent as jest.Mock).mockReturnValue(event)
            ;(stripe.subscriptions.retrieve as jest.Mock).mockResolvedValue(event.data.object)
            ;(sql as jest.Mock)
                .mockResolvedValueOnce([user]) // resolveUserId
                .mockResolvedValueOnce(undefined) // INSERT subscription
                .mockResolvedValueOnce(undefined) // UPDATE users to free

            const request = new Request('http://localhost:3000/api/stripe/webhook', {
                method: 'POST',
                headers: { 'stripe-signature': 'valid-sig' },
                body: JSON.stringify(event),
            })

            const response = await POST(request as any)
            expect(response.status).toBe(200)
        })
    })

    describe('checkout.session.async_payment_succeeded event', () => {
        it('grants credits for async payment methods', async () => {
            const user = createTestUser()
            const event: Stripe.Event = {
                id: 'evt_test',
                object: 'event',
                type: 'checkout.session.async_payment_succeeded',
                data: {
                    object: {
                        id: 'cs_test_async',
                        payment_status: 'paid',
                        metadata: { userId: user.id, kind: 'credit_pack' },
                    },
                },
            } as any

            ;(stripe.webhooks.constructEvent as jest.Mock).mockReturnValue(event)
            ;(sql as jest.Mock)
                .mockResolvedValueOnce([{ user_id: user.id }]) // INSERT credit_pack_purchases
                .mockResolvedValueOnce([{ id: user.id }]) // UPDATE users

            const request = new Request('http://localhost:3000/api/stripe/webhook', {
                method: 'POST',
                headers: { 'stripe-signature': 'valid-sig' },
                body: JSON.stringify(event),
            })

            const response = await POST(request as any)
            expect(response.status).toBe(200)
        })
    })

    describe('Idempotency', () => {
        it('handles duplicate webhook events gracefully', async () => {
            const user = createTestUser()
            const event: Stripe.Event = {
                id: 'evt_duplicate',
                object: 'event',
                type: 'checkout.session.completed',
                data: {
                    object: {
                        id: 'cs_test',
                        mode: 'payment',
                        payment_status: 'paid',
                        metadata: { userId: user.id, kind: 'credit_pack' },
                    },
                },
            } as any

            ;(stripe.webhooks.constructEvent as jest.Mock).mockReturnValue(event)
            ;(sql as jest.Mock)
                .mockResolvedValueOnce([]) // ON CONFLICT returns empty (duplicate)
                .mockResolvedValueOnce([]) // No rows updated

            const request = new Request('http://localhost:3000/api/stripe/webhook', {
                method: 'POST',
                headers: { 'stripe-signature': 'valid-sig' },
                body: JSON.stringify(event),
            })

            const response = await POST(request as any)
            expect(response.status).toBe(200)
            expect(await response.json()).toEqual({ received: true })
        })
    })

    describe('Error Handling', () => {
        it('ignores unknown event types', async () => {
            const event: Stripe.Event = {
                id: 'evt_unknown',
                object: 'event',
                type: 'unknown.event',
                data: { object: {} },
            } as any

            ;(stripe.webhooks.constructEvent as jest.Mock).mockReturnValue(event)

            const request = new Request('http://localhost:3000/api/stripe/webhook', {
                method: 'POST',
                headers: { 'stripe-signature': 'valid-sig' },
                body: JSON.stringify(event),
            })

            const response = await POST(request as any)
            expect(response.status).toBe(200)
            expect(await response.json()).toEqual({ received: true })
        })

        it('handles missing user ID gracefully', async () => {
            const event: Stripe.Event = {
                id: 'evt_test',
                object: 'event',
                type: 'checkout.session.completed',
                data: {
                    object: {
                        id: 'cs_test',
                        mode: 'payment',
                        payment_status: 'paid',
                        metadata: {}, // No userId
                    },
                },
            } as any

            ;(stripe.webhooks.constructEvent as jest.Mock).mockReturnValue(event)

            const request = new Request('http://localhost:3000/api/stripe/webhook', {
                method: 'POST',
                headers: { 'stripe-signature': 'valid-sig' },
                body: JSON.stringify(event),
            })

            const response = await POST(request as any)
            expect(response.status).toBe(200)
        })
    })
})
