import * as Sentry from '@sentry/nextjs'
import { getConsent } from '@/lib/consent/consent-store'

const consent = getConsent()

if (consent.analytics) {
    Sentry.init({
        dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
        tracesSampleRate: 0.1,
        debug: false,
    })
}
