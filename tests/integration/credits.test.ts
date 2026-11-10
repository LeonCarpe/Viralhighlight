import { GET } from '@/app/api/credits/usage/route'
import { getServerSession } from 'next-auth'
import { sql } from '@/lib/db'
import { createMockSession, mockGetServerSession } from '../lib/test-client'
import { testDb, resetTestDb, createTestUser } from '../lib/db.mock'

jest.mock('next-auth')
jest.mock('@/lib/db')

describe('/api/credits/usage', () => {
    beforeEach(() => {
        resetTestDb()
        jest.clearAllMocks()
    })

    describe('Authentication', () => {
        it('returns 401 when user is not authenticated', async () => {
            mockGetServerSession(null)

            const request = new Request('http://localhost:3000/api/credits/usage', {
                method: 'GET',
            })

            const response = await GET(request as any)
            expect(response.status).toBe(401)
            expect(await response.json()).toEqual({ error: 'Unauthorized' })
        })

        it('returns 401 when user.id is missing from session', async () => {
            mockGetServerSession({ user: { email: 'test@test.com' } })

            const request = new Request('http://localhost:3000/api/credits/usage', {
                method: 'GET',
            })

            const response = await GET(request as any)
            expect(response.status).toBe(401)
        })
    })

    describe('Credit Retrieval', () => {
        it('returns user credits on success', async () => {
            const session = createMockSession({ user: { id: 'user-123' } })
            mockGetServerSession(session)

            const creditInfo = {
                credits_remaining: 50,
                pack_credits: 20,
                credits_used: 30,
                credits_reset_at: new Date(),
                plan: 'free',
            }

            ;(sql as jest.Mock).mockResolvedValueOnce([creditInfo])

            const request = new Request('http://localhost:3000/api/credits/usage', {
                method: 'GET',
            })

            const response = await GET(request as any)
            expect(response.status).toBe(200)

            const data = await response.json()
            expect(data).toEqual({
                remaining: 70, // 50 + 20
                used: 30,
                resetAt: creditInfo.credits_reset_at.toISOString(),
                plan: 'free',
            })
        })

        it('returns correct remaining balance (monthly + pack)', async () => {
            const session = createMockSession()
            mockGetServerSession(session)

            ;(sql as jest.Mock).mockResolvedValueOnce([
                {
                    credits_remaining: 10,
                    pack_credits: 100,
                    credits_used: 40,
                    credits_reset_at: new Date('2025-01-10'),
                    plan: 'pro',
                },
            ])

            const request = new Request('http://localhost:3000/api/credits/usage')
            const response = await GET(request as any)
            const data = await response.json()

            expect(data.remaining).toBe(110)
            expect(data.plan).toBe('pro')
        })

        it('handles pro plan with reset date', async () => {
            const session = createMockSession()
            mockGetServerSession(session)

            const resetDate = new Date('2025-12-10T23:59:59Z')
            ;(sql as jest.Mock).mockResolvedValueOnce([
                {
                    credits_remaining: 100,
                    pack_credits: 0,
                    credits_used: 0,
                    credits_reset_at: resetDate,
                    plan: 'pro',
                },
            ])

            const request = new Request('http://localhost:3000/api/credits/usage')
            const response = await GET(request as any)
            const data = await response.json()

            expect(data.remaining).toBe(100)
            expect(data.resetAt).toBe(resetDate.toISOString())
        })
    })

    describe('Error Handling', () => {
        it('returns 500 when database query fails', async () => {
            const session = createMockSession()
            mockGetServerSession(session)

            ;(sql as jest.Mock).mockRejectedValueOnce(new Error('DB connection lost'))

            const request = new Request('http://localhost:3000/api/credits/usage')
            const response = await GET(request as any)

            expect(response.status).toBe(500)
            expect(await response.json()).toEqual({ error: 'Failed to load credits' })
        })

        it('returns 500 when user not found in DB', async () => {
            const session = createMockSession()
            mockGetServerSession(session)

            ;(sql as jest.Mock).mockResolvedValueOnce([]) // Empty result

            const request = new Request('http://localhost:3000/api/credits/usage')
            const response = await GET(request as any)

            expect(response.status).toBe(500)
        })
    })

    describe('Edge Cases', () => {
        it('handles zero credits correctly', async () => {
            const session = createMockSession()
            mockGetServerSession(session)

            ;(sql as jest.Mock).mockResolvedValueOnce([
                {
                    credits_remaining: 0,
                    pack_credits: 0,
                    credits_used: 100,
                    credits_reset_at: new Date(),
                    plan: 'free',
                },
            ])

            const request = new Request('http://localhost:3000/api/credits/usage')
            const response = await GET(request as any)
            const data = await response.json()

            expect(data.remaining).toBe(0)
            expect(data.used).toBe(100)
        })

        it('handles only pack credits (no monthly)', async () => {
            const session = createMockSession()
            mockGetServerSession(session)

            ;(sql as jest.Mock).mockResolvedValueOnce([
                {
                    credits_remaining: 0,
                    pack_credits: 50,
                    credits_used: 50,
                    credits_reset_at: new Date(),
                    plan: 'free',
                },
            ])

            const request = new Request('http://localhost:3000/api/credits/usage')
            const response = await GET(request as any)
            const data = await response.json()

            expect(data.remaining).toBe(50)
        })
    })
})
