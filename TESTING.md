# ViralHighlight Testing Guide

## Test Structure

- **Unit Tests** (`tests/unit/`) - Core logic (credits, auth, tools registry)
- **Integration Tests** (`tests/integration/`) - API endpoints, database operations
- **E2E Tests** (`tests/e2e/`) - User workflows (login, tool generation, language switching)
- **i18n Tests** (`tests/i18n/`) - Multi-language support, translation completeness

## Running Tests

```bash
# All tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage

# E2E only
npm run test:e2e

# Unit only
npm test tests/unit

# Integration only
npm test tests/integration

# i18n only
npm test tests/i18n
```

## Coverage Targets

- **Unit**: 80%+
- **Integration**: 75%+
- **i18n**: 100% (all locales verified)
- **Overall**: 80%+ lines/functions/branches

## Test Dependencies

- `jest` + `ts-jest` - Unit & integration tests
- `@testing-library/react` - Component testing
- `supertest` - API endpoint testing
- `playwright` - E2E testing
- `@faker-js/faker` - Test data generation

## Mocked Services

- Stripe API (checkout, webhooks)
- Groq API (AI generation)
- Instagram/TikTok scrapers
- Database (fixtures in `tests/fixtures/`)

## CI Integration

Tests run on every PR:
```bash
npm run lint
npm test -- --coverage
npm run build
```
