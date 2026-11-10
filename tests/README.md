# ViralHighlight Integration Tests

Comprehensive integration test suite for ViralHighlight API endpoints using Jest and mocked external services.

## Setup

Install test dependencies:
```bash
npm install --save-dev jest ts-jest @types/jest @types/jsonwebtoken jsonwebtoken supertest jest-mock-extended
```

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run only integration tests
npm run test:integration

# Run with coverage report
npm run test:coverage
```

## Test Coverage

### Endpoints Tested (75%+ API layer coverage)

| Endpoint | Coverage | Tests |
|----------|----------|-------|
| `/api/tools/generate` | 24 tests | POST tool generation with auth, validation, rate limiting, credits, CSRF |
| `/api/stripe/webhook` | 18 tests | Webhook signature verification, credit grants, subscription sync |
| `/api/stripe/checkout` | 12 tests | Customer creation, session management, metadata tracking |
| `/api/credits/usage` | 11 tests | Credit retrieval, balance calculation, error handling |
| `/api/history` | 23 tests | GET/POST history, pagination, data isolation, cleanup |
| **Auth Session** | 29 tests | Session retrieval, validation, plan access, expiration |
| **Total** | **117 tests** | Full API contract verification |

## Test Organization

```
tests/
├── integration/
│   ├── tools-generate.test.ts      # Tool generation (auth, validation, rate limit, credits, CSRF)
│   ├── stripe-webhook.test.ts      # Webhook processing (signatures, idempotency)
│   ├── stripe-checkout.test.ts     # Checkout session creation
│   ├── credits.test.ts             # Credit balance checks
│   ├── history.test.ts             # Generation history (GET/POST/pagination)
│   └── auth-session.test.ts        # Session management
└── lib/
    ├── db.mock.ts                  # In-memory test DB fixtures
    ├── test-client.ts              # Mock session/JWT helpers
    └── db.mock.ts                  # Database state utilities
```

## Key Testing Patterns

### 1. Mock Management
All external services are mocked:
- `next-auth` → `getServerSession()` mocked
- `@/lib/db` → `sql()` mocked
- `stripe` → SDK mocked
- Database queries → return controlled test data

### 2. Request/Response Contracts

**HTTP Status Codes Tested:**
- `200` ✅ Success
- `400` ✅ Bad request (invalid input)
- `401` ✅ Unauthorized (missing auth)
- `403` ✅ Forbidden (CSRF, invalid origin)
- `404` ✅ Not found (missing tool/resource)
- `413` ✅ Payload too large
- `429` ✅ Rate limited / insufficient credits
- `500` ✅ Server error

**Response Validation:**
- Error messages are informative
- Success responses include required fields
- Headers contain expected metadata (credits, retry-after, etc.)

### 3. Authentication & Authorization

**Protected Endpoints:**
- Stripe checkout requires authenticated user
- Credits check requires user ID in session
- History operations require session
- Tool generation requires auth for expensive tools (>4 credits)

**Guest Access:**
- Cheap tools (≤4 credits) allow unauthenticated use
- 1 lifetime use per IP
- Guest flag returned in response

### 4. Credit System

**Tested Scenarios:**
- ✅ Credits deducted atomically on generation
- ✅ Refunded if generation fails
- ✅ Monthly + pack credits combined
- ✅ Free plan vs Pro plan allocation
- ✅ Email notification when credits ≤ 5
- ✅ Insufficient credits rejected (429)
- ✅ Credit cost varies by tool

### 5. Stripe Integration

**Webhook Events:**
- ✅ `checkout.session.completed` → grant credits
- ✅ `checkout.session.async_payment_succeeded` → async payment (SEPA/Bancontact)
- ✅ `customer.subscription.created` → upgrade to pro
- ✅ `customer.subscription.updated` → sync status
- ✅ `customer.subscription.deleted` → downgrade to free

**Idempotency:**
- Duplicate webhooks don't duplicate credits
- ON CONFLICT handles retried events

**Signature Verification:**
- Invalid signature = 400 + error
- Missing header = 400 + error
- Valid signature = event processed

### 6. Rate Limiting

**Per-User Limits:**
- 20 requests/minute for authenticated users
- Returns 429 + `Retry-After` header when exceeded
- In-memory tracking (resets with server restart)

### 7. Data Isolation

**User Boundaries:**
- Users can only see their own generation history
- Credits/usage is per-user
- Stripe customer linked to user

### 8. Error Handling

**Graceful Degradation:**
- DB errors logged, user-friendly message returned
- Failed email sends don't block request
- History save failures don't block tool generation
- Guest limit failure gracefully falls through to auth check

## Adding New Tests

### Template: Testing an Endpoint

```typescript
import { POST } from '@/app/api/endpoint/route'
import { getServerSession } from 'next-auth'
import { sql } from '@/lib/db'
import { createMockSession, mockGetServerSession } from '../lib/test-client'

jest.mock('next-auth')
jest.mock('@/lib/db')

describe('/api/endpoint', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Authentication', () => {
    it('returns 401 when not authenticated', async () => {
      mockGetServerSession(null)

      const request = new Request('http://localhost:3000/api/endpoint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ /* input */ })
      })

      const response = await POST(request as any)
      expect(response.status).toBe(401)
    })
  })

  describe('Happy Path', () => {
    it('returns 200 on success', async () => {
      mockGetServerSession(createMockSession())
      ;(sql as jest.Mock).mockResolvedValueOnce([/* mock data */])

      const request = new Request('http://localhost:3000/api/endpoint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ /* input */ })
      })

      const response = await POST(request as any)
      expect(response.status).toBe(200)
    })
  })
})
```

### Test Helpers

**Create authenticated request:**
```typescript
const session = createMockSession({
  user: {
    id: 'user-123',
    email: 'test@example.com',
    plan: 'pro'
  }
})
mockGetServerSession(session)
```

**Mock database query:**
```typescript
;(sql as jest.Mock).mockResolvedValueOnce([
  { id: '123', name: 'Test' }
])
```

**Create test user:**
```typescript
const user = createTestUser({
  plan: 'pro',
  credits_remaining: 100
})
```

## Coverage Goals

- **API Layer:** 75%+ (120+ endpoints/routes)
- **Auth Guards:** 100%
- **Credit Deduction:** 100%
- **Error Paths:** 80%+
- **DB Queries:** 70%+ (mocked)

## Mocking Strategy

### Why Mock External Services?

1. **Speed:** Tests run in milliseconds without I/O
2. **Isolation:** No test database/Stripe account needed
3. **Determinism:** No flaky network calls
4. **Cost:** No Stripe API charges for tests
5. **Offline:** Tests work without internet

### What's Mocked

| Service | Mock Library | Purpose |
|---------|--------------|---------|
| `next-auth` | Jest mock | Session management |
| Database (`sql()`) | Jest mock | Query execution |
| Stripe SDK | Jest mock | Webhook processing, checkout |
| Email (Resend) | Not used in tests | Fire-and-forget |

### Not Mocked

- Core business logic (credit deduction, calculations)
- Request validation (input checks)
- JSON serialization

## Debugging Tests

**Print mocked call:**
```typescript
console.log((sql as jest.Mock).mock.calls)
```

**Check what was called:**
```typescript
expect(sql).toHaveBeenCalledWith(
  expect.stringContaining('UPDATE users')
)
```

**Verbose error logging:**
```bash
npm test -- --verbose
```

## Common Issues

### Issue: "Cannot find module '@/lib/db'"
**Solution:** Jest `moduleNameMapper` in `jest.config.js` must map `@` to project root.

### Issue: "Tests hang or timeout"
**Solution:** Ensure `jest.setTimeout(30000)` in setup.ts. Mocks must resolve/reject.

### Issue: "Session is null"
**Solution:** Call `mockGetServerSession(session)` before making request.

### Issue: "sql mock not called"
**Solution:** Check that endpoint imports `sql` from `@/lib/db` and uses it.

## Next Steps

- Add E2E tests with Playwright for critical user flows
- Add load testing for rate limiting
- Add database integration tests (optional)
- Monitor test coverage in CI/CD

---

**Test Framework:** Jest + TypeScript  
**Mocking:** Jest mocks + jest-mock-extended  
**Coverage Target:** 75%+ API layer  
**Last Updated:** 2025-01-10
