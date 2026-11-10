// Global test setup
process.env.NEXTAUTH_SECRET = 'test-secret-key'
process.env.NEXTAUTH_URL = 'http://localhost:3000'
process.env.NEXT_PUBLIC_APP_URL = 'http://localhost:3000'
process.env.GOOGLE_CLIENT_ID = 'test-google-id'
process.env.GOOGLE_CLIENT_SECRET = 'test-google-secret'
process.env.STRIPE_SECRET_KEY = 'sk_test_fake'
process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test_fake'
process.env.STRIPE_PRO_PRICE_ID = 'price_test_pro'
process.env.STRIPE_CREDIT_PACK_PRICE_ID = 'price_test_pack'
process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/viralhighlight_test'

jest.setTimeout(30000)
