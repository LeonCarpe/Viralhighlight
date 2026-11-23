import * as Sentry from '@sentry/nextjs'
import { getConsent } from '@/lib/consent/consent-store'

const canTrack = getConsent() === 'accepted'

if (canTrack) {
  Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    tracesSampleRate: 0.1,
    debug: false,
  })
}
