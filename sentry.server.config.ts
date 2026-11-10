import * as Sentry from '@sentry/nextjs'

Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

    tracesSampleRate: 0.1,

    debug: false,

    // Ignore expected operational errors that don't need reporting
    ignoreErrors: [
        'No posts found for this account',
        'Insufficient credits',
        'Unauthorized',
    ],
})
