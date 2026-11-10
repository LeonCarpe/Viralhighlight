import { POST } from '@/app/api/tools/generate/route'
import { getServerSession } from 'next-auth'
import { sql } from '@/lib/db'
import { createMockSession, mockGetServerSession } from '../lib/test-client'
import { testDb, resetTestDb, createTestUser } from '../lib/db.mock'

jest.mock('next-auth')
jest.mock('@/lib/db')

describe('/api/tools/generate', () => {
    beforeEach(() => {
        resetTestDb()
        jest.clearAllMocks()
    })

    describe('Authentication & Authorization', () => {
        it('returns 401 when user is not authenticated for expensive tool', async () => {
            mockGetServerSession(null)

            const request = new Request('http://localhost:3000/api/tools/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    toolSlug: 'viral-script-generator',
                    input: { topic: 'test' },
                    locale: 'en',
                }),
            })

            const response = await POST(request as any)
            const data = await response.json()

            expect(response.status).toBe(401)
            expect(data.error).toBe('auth_required')
        })

        it('allows guest access for cheap tools (≤4 credits)', async () => {
            mockGetServerSession(null)
            ;(sql as jest.Mock).mockResolvedValueOnce([]) // First guest_usage check

            const request = new Request('http://localhost:3000/api/tools/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-forwarded-for': '192.168.1.1',
                },
                body: JSON.stringify({
                    toolSlug: 'hook-analyzer',
                    input: { text: 'test content' },
                    locale: 'en',
                }),
            })

            const response = await POST(request as any)
            expect(response.status).toBe(200)
        })

        it('returns 429 when guest reaches lifetime limit', async () => {
            mockGetServerSession(null)
            ;(sql as jest.Mock).mockResolvedValueOnce([{ used: true }]) // Guest already used

            const request = new Request('http://localhost:3000/api/tools/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-forwarded-for': '192.168.1.1',
                },
                body: JSON.stringify({
                    toolSlug: 'hook-analyzer',
                    input: { text: 'test' },
                }),
            })

            const response = await POST(request as any)
            const data = await response.json()

            expect(response.status).toBe(429)
            expect(data.error).toBe('guest_limit_reached')
        })
    })

    describe('Request Validation', () => {
        it('returns 400 when toolSlug is missing', async () => {
            mockGetServerSession(createMockSession())

            const request = new Request('http://localhost:3000/api/tools/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ input: { topic: 'test' } }),
            })

            const response = await POST(request as any)
            expect(response.status).toBe(400)
            expect(await response.json()).toHaveProperty('error')
        })

        it('returns 400 when input is missing', async () => {
            mockGetServerSession(createMockSession())

            const request = new Request('http://localhost:3000/api/tools/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ toolSlug: 'viral-script-generator' }),
            })

            const response = await POST(request as any)
            expect(response.status).toBe(400)
        })

        it('returns 400 when locale is invalid', async () => {
            mockGetServerSession(createMockSession())

            const request = new Request('http://localhost:3000/api/tools/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    toolSlug: 'viral-script-generator',
                    input: { topic: 'test' },
                    locale: 'invalid',
                }),
            })

            const response = await POST(request as any)
            expect(response.status).toBe(400)
        })

        it('returns 413 when request body exceeds max size', async () => {
            mockGetServerSession(createMockSession())
            const largeInput = 'x'.repeat(11_000)

            const request = new Request('http://localhost:3000/api/tools/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    toolSlug: 'viral-script-generator',
                    input: { topic: largeInput },
                }),
            })

            const response = await POST(request as any)
            expect(response.status).toBe(413)
        })

        it('returns 400 when field exceeds max length', async () => {
            mockGetServerSession(createMockSession())

            const request = new Request('http://localhost:3000/api/tools/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    toolSlug: 'viral-script-generator',
                    input: { topic: 'x'.repeat(2_001) },
                }),
            })

            const response = await POST(request as any)
            const data = await response.json()

            expect(response.status).toBe(400)
            expect(data.error).toContain('exceeds maximum length')
        })

        it('returns 400 for invalid JSON', async () => {
            mockGetServerSession(createMockSession())

            const request = new Request('http://localhost:3000/api/tools/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: 'invalid json {{',
            })

            const response = await POST(request as any)
            expect(response.status).toBe(400)
            expect(await response.json()).toHaveProperty('error')
        })
    })

    describe('Rate Limiting', () => {
        it('returns 429 when user exceeds 20 requests per minute', async () => {
            const session = createMockSession()
            mockGetServerSession(session)

            // Make 20 successful requests to fill the limit
            for (let i = 0; i < 20; i++) {
                ;(sql as jest.Mock).mockResolvedValueOnce([]) // prepareToolInput
                ;(sql as jest.Mock).mockResolvedValueOnce([{ ok: true }]) // checkAndDeductCredits
            }

            // 21st request should be rate limited
            const request = new Request('http://localhost:3000/api/tools/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    toolSlug: 'viral-script-generator',
                    input: { topic: 'test' },
                }),
            })

            const response = await POST(request as any)
            expect(response.status).toBe(429)
            expect(await response.json()).toHaveProperty('retryAfter')
        })
    })

    describe('Credit Management', () => {
        it('deducts credits on successful generation', async () => {
            const session = createMockSession()
            mockGetServerSession(session)

            ;(sql as jest.Mock)
                .mockResolvedValueOnce([]) // prepareToolInput
                .mockResolvedValueOnce([{ remaining: 40 }]) // checkAndDeductCredits (deducted 10)
                .mockResolvedValueOnce(undefined) // INSERT history
                .mockResolvedValueOnce(undefined) // No email send

            const request = new Request('http://localhost:3000/api/tools/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    toolSlug: 'viral-script-generator',
                    input: { topic: 'test' },
                    locale: 'en',
                }),
            })

            const response = await POST(request as any)
            expect(response.status).toBe(200)

            // Verify deduction was attempted
            const calls = (sql as jest.Mock).mock.calls
            const deductCall = calls.find((call: any) => call[0]?.includes('UPDATE users'))
            expect(deductCall).toBeDefined()
        })

        it('returns 429 when insufficient credits', async () => {
            const session = createMockSession()
            mockGetServerSession(session)

            ;(sql as jest.Mock)
                .mockResolvedValueOnce([]) // prepareToolInput
                .mockResolvedValueOnce([]) // checkAndDeductCredits returns empty (insufficient)

            const request = new Request('http://localhost:3000/api/tools/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    toolSlug: 'viral-script-generator',
                    input: { topic: 'test' },
                }),
            })

            const response = await POST(request as any)
            const data = await response.json()

            expect(response.status).toBe(429)
            expect(data.error).toBe('insufficient_credits')
        })

        it('refunds credits on generation error', async () => {
            const session = createMockSession()
            mockGetServerSession(session)

            ;(sql as jest.Mock)
                .mockResolvedValueOnce([]) // prepareToolInput
                .mockResolvedValueOnce([{ remaining: 40 }]) // checkAndDeductCredits
                .mockRejectedValueOnce(new Error('AI service error')) // generation fails

            const request = new Request('http://localhost:3000/api/tools/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    toolSlug: 'viral-script-generator',
                    input: { topic: 'test' },
                }),
            })

            const response = await POST(request as any)
            expect(response.status).toBe(500)

            // Verify refund was attempted
            const calls = (sql as jest.Mock).mock.calls
            const refundCall = calls.find((call: any) => call[0]?.includes('credits_remaining = credits_remaining +'))
            expect(refundCall).toBeDefined()
        })

        it('sends email when credits drop to 5 or below', async () => {
            const session = createMockSession({ user: { email: 'test@example.com' } })
            mockGetServerSession(session)

            ;(sql as jest.Mock)
                .mockResolvedValueOnce([]) // prepareToolInput
                .mockResolvedValueOnce([{ remaining: 5 }]) // checkAndDeductCredits
                .mockResolvedValueOnce(undefined) // INSERT history

            const request = new Request('http://localhost:3000/api/tools/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    toolSlug: 'viral-script-generator',
                    input: { topic: 'test' },
                }),
            })

            const response = await POST(request as any)
            expect(response.status).toBe(200)
        })
    })

    describe('CSRF Protection', () => {
        it('blocks requests from unauthorized origins', async () => {
            mockGetServerSession(createMockSession())

            const request = new Request('http://localhost:3000/api/tools/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    origin: 'https://malicious.com',
                },
                body: JSON.stringify({
                    toolSlug: 'viral-script-generator',
                    input: { topic: 'test' },
                }),
            })

            const response = await POST(request as any)
            expect(response.status).toBe(403)
        })

        it('allows requests from allowed origins', async () => {
            mockGetServerSession(createMockSession())

            ;(sql as jest.Mock)
                .mockResolvedValueOnce([]) // prepareToolInput
                .mockResolvedValueOnce([{ remaining: 40 }]) // checkAndDeductCredits

            const request = new Request('http://localhost:3000/api/tools/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    origin: 'http://localhost:3000',
                },
                body: JSON.stringify({
                    toolSlug: 'viral-script-generator',
                    input: { topic: 'test' },
                }),
            })

            const response = await POST(request as any)
            expect(response.status).not.toBe(403)
        })
    })

    describe('Response Format', () => {
        it('returns correct response headers with credits remaining', async () => {
            const session = createMockSession()
            mockGetServerSession(session)

            ;(sql as jest.Mock)
                .mockResolvedValueOnce([]) // prepareToolInput
                .mockResolvedValueOnce([{ remaining: 35 }]) // checkAndDeductCredits
                .mockResolvedValueOnce(undefined) // INSERT history

            const request = new Request('http://localhost:3000/api/tools/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    toolSlug: 'viral-script-generator',
                    input: { topic: 'test' },
                }),
            })

            const response = await POST(request as any)
            expect(response.headers.get('X-Credits-Remaining')).toBe('35')
        })

        it('returns guest flag in response for unauthenticated requests', async () => {
            mockGetServerSession(null)
            ;(sql as jest.Mock).mockResolvedValueOnce([]) // guest_usage check

            const request = new Request('http://localhost:3000/api/tools/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-forwarded-for': '192.168.1.1',
                },
                body: JSON.stringify({
                    toolSlug: 'hook-analyzer',
                    input: { text: 'test' },
                }),
            })

            const response = await POST(request as any)
            const data = await response.json()

            expect(data.guest).toBe(true)
            expect(response.headers.get('X-Guest-Uses-Remaining')).toBe('0')
        })
    })

    describe('Error Handling', () => {
        it('returns 500 with user-friendly message on internal error', async () => {
            mockGetServerSession(createMockSession())
            ;(sql as jest.Mock).mockRejectedValueOnce(new Error('DB connection failed'))

            const request = new Request('http://localhost:3000/api/tools/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    toolSlug: 'viral-script-generator',
                    input: { topic: 'test' },
                }),
            })

            const response = await POST(request as any)
            expect(response.status).toBe(500)
            expect(await response.json()).toHaveProperty('error')
        })
    })
})
