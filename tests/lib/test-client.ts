import { getServerSession } from 'next-auth'
import jwt from 'jsonwebtoken'
import type { Session } from 'next-auth'

// Mock session creation for tests
export function createMockSession(overrides?: Partial<Session>): Session {
    const defaultSession: Session = {
        user: {
            id: 'test-user-id',
            email: 'test@example.com',
            name: 'Test User',
            plan: 'free',
            stripeCustomerId: null,
            ...overrides?.user,
        },
        expires: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        ...overrides,
    } as Session

    return defaultSession
}

// JWT token for authenticated requests
export function createJWT(payload: any, secret = 'test-secret-key'): string {
    return jwt.sign(payload, secret, { algorithm: 'HS256' })
}

// Create authorization header
export function createAuthHeader(session: Session): { Authorization: string } {
    const token = createJWT({
        id: session.user.id,
        email: session.user.email,
        plan: session.user.plan,
        stripeCustomerId: session.user.stripeCustomerId,
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 24 * 60 * 60,
    })

    return {
        Authorization: `Bearer ${token}`,
    }
}

// Mock getServerSession to return custom session
export function mockGetServerSession(session: Session | null) {
    const getServerSessionMock = getServerSession as jest.Mock
    getServerSessionMock.mockResolvedValue(session)
}
