import { sql as realSql } from '@/lib/db'

// In-memory test database (simulates DB state)
export const testDb = {
    users: new Map<string, any>(),
    subscriptions: new Map<string, any>(),
    usageLog: new Map<string, any>(),
    creditPackPurchases: new Map<string, any>(),
    generationHistory: new Map<string, any>(),
    guestUsage: new Map<string, any>(),
    trackedAccounts: new Map<string, any>(),
}

export function resetTestDb() {
    testDb.users.clear()
    testDb.subscriptions.clear()
    testDb.usageLog.clear()
    testDb.creditPackPurchases.clear()
    testDb.generationHistory.clear()
    testDb.guestUsage.clear()
    testDb.trackedAccounts.clear()
}

export function createTestUser(overrides?: Partial<any>) {
    const id = `user-${Math.random().toString(36).substring(7)}`
    const user = {
        id,
        email: `test${Math.random()}@test.com`,
        name: 'Test User',
        password_hash: null,
        plan: 'free',
        stripe_customer_id: null,
        credits_remaining: 50,
        pack_credits: 0,
        credits_used: 0,
        credits_reset_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        locale: 'en',
        created_at: new Date(),
        updated_at: new Date(),
        ...overrides,
    }
    testDb.users.set(id, user)
    return user
}

export function createStripeCustomer(overrides?: any) {
    return {
        id: `cus_test${Math.random().toString(36).substring(7)}`,
        email: `stripe${Math.random()}@test.com`,
        ...overrides,
    }
}

export function createCheckoutSession(overrides?: any) {
    return {
        id: `cs_test${Math.random().toString(36).substring(7)}`,
        payment_status: 'paid',
        mode: 'payment' as const,
        metadata: {
            userId: 'test-user-id',
            kind: 'credit_pack',
        },
        ...overrides,
    }
}
