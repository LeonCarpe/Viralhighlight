import { GET, POST } from '@/app/api/history/route'
import { getServerSession } from 'next-auth'
import { sql } from '@/lib/db'
import { createMockSession, mockGetServerSession } from '../lib/test-client'
import { testDb, resetTestDb } from '../lib/db.mock'

jest.mock('next-auth')
jest.mock('@/lib/db')

describe('/api/history', () => {
    beforeEach(() => {
        resetTestDb()
        jest.clearAllMocks()
    })

    describe('GET - Fetch History', () => {
        describe('Authentication', () => {
            it('returns 401 when user is not authenticated', async () => {
                mockGetServerSession(null)

                const request = new Request('http://localhost:3000/api/history', {
                    method: 'GET',
                })

                const response = await GET(request as any)
                expect(response.status).toBe(401)
                expect(await response.json()).toEqual({ error: 'Unauthorized' })
            })

            it('returns 401 when user.id is missing', async () => {
                mockGetServerSession({ user: { email: 'test@test.com' } })

                const request = new Request('http://localhost:3000/api/history')
                const response = await GET(request as any)

                expect(response.status).toBe(401)
            })
        })

        describe('History Retrieval', () => {
            it('returns user generation history', async () => {
                const session = createMockSession({ user: { id: 'user-123' } })
                mockGetServerSession(session)

                const historyItems = [
                    {
                        id: 'hist-1',
                        tool_slug: 'viral-script-generator',
                        input_data: JSON.stringify({ topic: 'test' }),
                        results: 'Generated script...',
                        locale: 'en',
                        credits_used: 10,
                        created_at: new Date('2025-01-01'),
                    },
                    {
                        id: 'hist-2',
                        tool_slug: 'hook-analyzer',
                        input_data: JSON.stringify({ text: 'test content' }),
                        results: 'Analysis results...',
                        locale: 'en',
                        credits_used: 5,
                        created_at: new Date('2025-01-02'),
                    },
                ]

                ;(sql as jest.Mock).mockResolvedValueOnce(historyItems)

                const request = new Request('http://localhost:3000/api/history')
                const response = await GET(request as any)

                expect(response.status).toBe(200)
                const data = await response.json()
                expect(data.history).toHaveLength(2)
                expect(data.history[0].tool_slug).toBe('viral-script-generator')
            })

            it('returns history sorted by date descending', async () => {
                const session = createMockSession()
                mockGetServerSession(session)

                ;(sql as jest.Mock).mockResolvedValueOnce([
                    {
                        id: 'hist-1',
                        tool_slug: 'tool-a',
                        created_at: new Date('2025-01-03'),
                        input_data: '{}',
                        results: 'result',
                        locale: 'en',
                        credits_used: 1,
                    },
                    {
                        id: 'hist-2',
                        tool_slug: 'tool-b',
                        created_at: new Date('2025-01-02'),
                        input_data: '{}',
                        results: 'result',
                        locale: 'en',
                        credits_used: 1,
                    },
                ])

                const request = new Request('http://localhost:3000/api/history')
                const response = await GET(request as any)
                const data = await response.json()

                expect(data.history[0].created_at).toBeGreaterThan(data.history[1].created_at)
            })

            it('limits history to 50 most recent items', async () => {
                const session = createMockSession()
                mockGetServerSession(session)

                ;(sql as jest.Mock).mockResolvedValueOnce([])

                const request = new Request('http://localhost:3000/api/history')
                await GET(request as any)

                // Verify LIMIT 50 was in the query
                const calls = (sql as jest.Mock).mock.calls
                const limitCall = calls.find((call: any) => call[0]?.includes('LIMIT 50'))
                expect(limitCall).toBeDefined()
            })

            it('returns empty history on 404 error gracefully', async () => {
                const session = createMockSession()
                mockGetServerSession(session)

                ;(sql as jest.Mock).mockRejectedValueOnce(new Error('Table not found'))

                const request = new Request('http://localhost:3000/api/history')
                const response = await GET(request as any)

                expect(response.status).toBe(200)
                expect(await response.json()).toEqual({ history: [] })
            })
        })
    })

    describe('POST - Save History', () => {
        describe('Authentication', () => {
            it('returns 401 when user is not authenticated', async () => {
                mockGetServerSession(null)

                const request = new Request('http://localhost:3000/api/history', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        toolSlug: 'viral-script-generator',
                        inputData: { topic: 'test' },
                        results: 'Generated script',
                    }),
                })

                const response = await POST(request as any)
                expect(response.status).toBe(401)
            })
        })

        describe('History Storage', () => {
            it('saves generation to history', async () => {
                const session = createMockSession()
                mockGetServerSession(session)

                ;(sql as jest.Mock)
                    .mockResolvedValueOnce(undefined) // INSERT
                    .mockResolvedValueOnce(undefined) // DELETE old

                const request = new Request('http://localhost:3000/api/history', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        toolSlug: 'viral-script-generator',
                        inputData: { topic: 'test topic' },
                        results: 'Generated script content',
                        locale: 'en',
                        creditsUsed: 10,
                    }),
                })

                const response = await POST(request as any)
                expect(response.status).toBe(200)
                expect(await response.json()).toEqual({ ok: true })

                // Verify INSERT was called
                const insertCall = (sql as jest.Mock).mock.calls.find((call: any) =>
                    call[0]?.includes('INSERT INTO generation_history')
                )
                expect(insertCall).toBeDefined()
            })

            it('stores input data as JSON', async () => {
                const session = createMockSession()
                mockGetServerSession(session)

                ;(sql as jest.Mock).mockResolvedValueOnce(undefined).mockResolvedValueOnce(undefined)

                const inputData = { topic: 'test', keywords: ['viral', 'hooks'] }

                const request = new Request('http://localhost:3000/api/history', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        toolSlug: 'tool-slug',
                        inputData,
                        results: 'results',
                    }),
                })

                await POST(request as any)

                // Verify JSON.stringify was used on input
                const insertCall = (sql as jest.Mock).mock.calls[0]
                expect(insertCall[0]).toContain(JSON.stringify(inputData))
            })

            it('uses default locale if not provided', async () => {
                const session = createMockSession()
                mockGetServerSession(session)

                ;(sql as jest.Mock).mockResolvedValueOnce(undefined).mockResolvedValueOnce(undefined)

                const request = new Request('http://localhost:3000/api/history', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        toolSlug: 'tool-slug',
                        inputData: {},
                        results: 'results',
                        // No locale provided
                    }),
                })

                await POST(request as any)

                // Verify 'en' default was used
                const insertCall = (sql as jest.Mock).mock.calls[0]
                expect(insertCall[0]).toContain("'en'")
            })

            it('uses default creditsUsed if not provided', async () => {
                const session = createMockSession()
                mockGetServerSession(session)

                ;(sql as jest.Mock).mockResolvedValueOnce(undefined).mockResolvedValueOnce(undefined)

                const request = new Request('http://localhost:3000/api/history', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        toolSlug: 'tool-slug',
                        inputData: {},
                        results: 'results',
                        // No creditsUsed provided
                    }),
                })

                await POST(request as any)

                // Verify default 1 credit was used
                const insertCall = (sql as jest.Mock).mock.calls[0]
                expect(insertCall[0]).toMatch(/\$\{1\}/)
            })

            it('keeps only 50 most recent history entries per user', async () => {
                const session = createMockSession()
                mockGetServerSession(session)

                ;(sql as jest.Mock)
                    .mockResolvedValueOnce(undefined) // INSERT
                    .mockResolvedValueOnce(undefined) // DELETE old

                const request = new Request('http://localhost:3000/api/history', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        toolSlug: 'tool-slug',
                        inputData: {},
                        results: 'results',
                    }),
                })

                await POST(request as any)

                // Verify DELETE cleanup was called
                const deleteCall = (sql as jest.Mock).mock.calls.find((call: any) =>
                    call[0]?.includes('DELETE FROM generation_history')
                )
                expect(deleteCall).toBeDefined()

                // Verify LIMIT 50 in delete query
                expect(deleteCall[0]).toContain('LIMIT 50')
            })
        })

        describe('Request Validation', () => {
            it('returns 400 for invalid JSON body', async () => {
                mockGetServerSession(createMockSession())

                const request = new Request('http://localhost:3000/api/history', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: 'invalid json {{',
                })

                const response = await POST(request as any)
                expect(response.status).toBe(400)
                expect(await response.json()).toEqual({ error: 'Invalid body' })
            })

            it('returns 400 for missing required fields', async () => {
                mockGetServerSession(createMockSession())

                const request = new Request('http://localhost:3000/api/history', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        toolSlug: 'tool-slug',
                        // Missing inputData and results
                    }),
                })

                const response = await POST(request as any)
                expect(response.status).toBe(400)
            })
        })

        describe('Error Handling', () => {
            it('returns 500 when INSERT fails', async () => {
                mockGetServerSession(createMockSession())

                ;(sql as jest.Mock).mockRejectedValueOnce(new Error('DB error'))

                const request = new Request('http://localhost:3000/api/history', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        toolSlug: 'tool-slug',
                        inputData: {},
                        results: 'results',
                    }),
                })

                const response = await POST(request as any)
                expect(response.status).toBe(500)
                expect(await response.json()).toEqual({ error: 'Failed to save' })
            })

            it('returns 500 when cleanup DELETE fails (but still saves)', async () => {
                mockGetServerSession(createMockSession())

                ;(sql as jest.Mock)
                    .mockResolvedValueOnce(undefined) // INSERT succeeds
                    .mockRejectedValueOnce(new Error('Delete failed')) // DELETE fails

                const request = new Request('http://localhost:3000/api/history', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        toolSlug: 'tool-slug',
                        inputData: {},
                        results: 'results',
                    }),
                })

                const response = await POST(request as any)
                expect(response.status).toBe(500)
            })
        })

        describe('Data Isolation', () => {
            it('only saves history for the authenticated user', async () => {
                const userId = 'user-123'
                const session = createMockSession({ user: { id: userId } })
                mockGetServerSession(session)

                ;(sql as jest.Mock).mockResolvedValueOnce(undefined).mockResolvedValueOnce(undefined)

                const request = new Request('http://localhost:3000/api/history', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        toolSlug: 'tool-slug',
                        inputData: {},
                        results: 'results',
                    }),
                })

                await POST(request as any)

                // Verify user_id was included in INSERT
                const insertCall = (sql as jest.Mock).mock.calls[0]
                expect(insertCall[0]).toContain(`\${${userId}}`)
            })
        })
    })
})
