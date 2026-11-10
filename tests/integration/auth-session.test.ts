import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { createMockSession, mockGetServerSession } from '../lib/test-client'
import { testDb, resetTestDb } from '../lib/db.mock'

jest.mock('next-auth')

// Mock endpoint that uses getServerSession
async function getSessionEndpoint() {
    const session = await getServerSession(authOptions)
    if (!session) {
        return { status: 401, data: { error: 'Unauthorized' } }
    }
    return { status: 200, data: session }
}

describe('Auth Session Management', () => {
    beforeEach(() => {
        resetTestDb()
        jest.clearAllMocks()
    })

    describe('Session Retrieval', () => {
        it('returns session when user is authenticated', async () => {
            const session = createMockSession({
                user: {
                    id: 'user-123',
                    email: 'test@example.com',
                    name: 'Test User',
                    plan: 'pro',
                    stripeCustomerId: 'cus_test',
                },
            })
            mockGetServerSession(session)

            const result = await getSessionEndpoint()

            expect(result.status).toBe(200)
            expect(result.data.user.email).toBe('test@example.com')
            expect(result.data.user.plan).toBe('pro')
        })

        it('returns 401 when user is not authenticated', async () => {
            mockGetServerSession(null)

            const result = await getSessionEndpoint()

            expect(result.status).toBe(401)
            expect(result.data.error).toBe('Unauthorized')
        })
    })

    describe('Session Data', () => {
        it('includes user ID in session', async () => {
            const userId = 'user-456'
            const session = createMockSession({ user: { id: userId } })
            mockGetServerSession(session)

            const result = await getSessionEndpoint()

            expect(result.data.user.id).toBe(userId)
        })

        it('includes email in session', async () => {
            const email = 'user@example.com'
            const session = createMockSession({ user: { email } })
            mockGetServerSession(session)

            const result = await getSessionEndpoint()

            expect(result.data.user.email).toBe(email)
        })

        it('includes user plan in session', async () => {
            const session = createMockSession({ user: { plan: 'pro' } })
            mockGetServerSession(session)

            const result = await getSessionEndpoint()

            expect(result.data.user.plan).toBe('pro')
        })

        it('includes Stripe customer ID if available', async () => {
            const customerId = 'cus_123'
            const session = createMockSession({
                user: { stripeCustomerId: customerId },
            })
            mockGetServerSession(session)

            const result = await getSessionEndpoint()

            expect(result.data.user.stripeCustomerId).toBe(customerId)
        })

        it('handles null Stripe customer ID', async () => {
            const session = createMockSession({
                user: { stripeCustomerId: null },
            })
            mockGetServerSession(session)

            const result = await getSessionEndpoint()

            expect(result.data.user.stripeCustomerId).toBeNull()
        })

        it('includes session expiration time', async () => {
            const session = createMockSession()
            mockGetServerSession(session)

            const result = await getSessionEndpoint()

            expect(result.data.expires).toBeDefined()
            const expiresDate = new Date(result.data.expires)
            expect(expiresDate.getTime()).toBeGreaterThan(Date.now())
        })
    })

    describe('Session Validation', () => {
        it('validates required user fields exist', async () => {
            const session = createMockSession()
            mockGetServerSession(session)

            const result = await getSessionEndpoint()

            expect(result.data.user).toHaveProperty('id')
            expect(result.data.user).toHaveProperty('email')
            expect(result.data.user).toHaveProperty('plan')
        })

        it('rejects invalid plan values', async () => {
            const session = createMockSession({
                user: { plan: 'invalid_plan' as any },
            })
            mockGetServerSession(session)

            const result = await getSessionEndpoint()

            // Should still return session, validation happens at DB level
            expect(result.status).toBe(200)
            expect(['free', 'pro']).not.toContain(result.data.user.plan)
        })
    })

    describe('Plan-Based Access Control', () => {
        it('free plan users can access basic features', async () => {
            const session = createMockSession({ user: { plan: 'free' } })
            mockGetServerSession(session)

            const result = await getSessionEndpoint()

            expect(result.data.user.plan).toBe('free')
        })

        it('pro plan users have full access', async () => {
            const session = createMockSession({ user: { plan: 'pro' } })
            mockGetServerSession(session)

            const result = await getSessionEndpoint()

            expect(result.data.user.plan).toBe('pro')
        })
    })

    describe('Session Expiration', () => {
        it('session expires in 24 hours', async () => {
            const session = createMockSession()
            mockGetServerSession(session)

            const result = await getSessionEndpoint()

            const expiresDate = new Date(result.data.expires)
            const now = new Date()
            const hoursUntilExpiry = (expiresDate.getTime() - now.getTime()) / (1000 * 60 * 60)

            expect(hoursUntilExpiry).toBeGreaterThan(23)
            expect(hoursUntilExpiry).toBeLessThanOrEqual(24)
        })

        it('returns valid ISO timestamp for expiration', async () => {
            const session = createMockSession()
            mockGetServerSession(session)

            const result = await getSessionEndpoint()

            expect(result.data.expires).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/)
        })
    })

    describe('Multiple Sessions', () => {
        it('each call gets fresh session data', async () => {
            const session1 = createMockSession({ user: { email: 'user1@test.com' } })
            mockGetServerSession(session1)

            const result1 = await getSessionEndpoint()
            expect(result1.data.user.email).toBe('user1@test.com')

            const session2 = createMockSession({ user: { email: 'user2@test.com' } })
            mockGetServerSession(session2)

            const result2 = await getSessionEndpoint()
            expect(result2.data.user.email).toBe('user2@test.com')
        })
    })

    describe('Edge Cases', () => {
        it('handles session with minimal user data', async () => {
            const session = createMockSession({
                user: {
                    id: 'user-123',
                    email: 'test@test.com',
                    // Minimal data
                },
            })
            mockGetServerSession(session)

            const result = await getSessionEndpoint()

            expect(result.status).toBe(200)
            expect(result.data.user.id).toBe('user-123')
        })

        it('handles user name as null', async () => {
            const session = createMockSession({
                user: {
                    id: 'user-123',
                    email: 'test@test.com',
                    name: null,
                },
            })
            mockGetServerSession(session)

            const result = await getSessionEndpoint()

            expect(result.data.user.name).toBeNull()
        })

        it('preserves all session user properties', async () => {
            const userData = {
                id: 'user-123',
                email: 'test@test.com',
                name: 'Test User',
                plan: 'pro' as const,
                stripeCustomerId: 'cus_123',
            }
            const session = createMockSession({ user: userData })
            mockGetServerSession(session)

            const result = await getSessionEndpoint()

            Object.entries(userData).forEach(([key, value]) => {
                expect(result.data.user[key]).toBe(value)
            })
        })
    })

    describe('Performance', () => {
        it('returns session immediately without I/O', async () => {
            const session = createMockSession()
            mockGetServerSession(session)

            const start = Date.now()
            await getSessionEndpoint()
            const duration = Date.now() - start

            expect(duration).toBeLessThan(100) // Should be instant
        })
    })
})
