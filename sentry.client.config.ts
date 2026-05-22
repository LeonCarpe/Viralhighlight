import * as Sentry from '@sentry/nextjs'

Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

    // Capture 10% of transactions for performance monitoring
    tracesSampleRate: 0.1,

    // Replay removed — it adds ~200KB to the client bundle for all users.
    // Re-enable when session recording becomes a priority:
    // replaysOnErrorSampleRate: 1.0,
    // replaysSessionSampleRate: 0.05,
    // integrations: [Sentry.replayIntegration({ maskAllText: true, blockAllMedia: true })],

    debug: false,
})
