import createNextIntlPlugin from 'next-intl/plugin'
import { withSentryConfig } from '@sentry/nextjs'
import bundleAnalyzer from '@next/bundle-analyzer'

const withNextIntl = createNextIntlPlugin('./i18n.ts')
const withBundleAnalyzer = bundleAnalyzer({ enabled: process.env.ANALYZE === 'true' })

/** @type {import('next').NextConfig} */
const nextConfig = {
  compress: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      // User avatars from Google OAuth
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
      // Viral Radar — post thumbnails from social platforms
      { protocol: 'https', hostname: '*.tiktokcdn.com' },
      { protocol: 'https', hostname: '*.cdninstagram.com' },
      { protocol: 'https', hostname: '*.fbcdn.net' },
      { protocol: 'https', hostname: 'i.ytimg.com' },
      { protocol: 'https', hostname: 'pbs.twimg.com' },
      // Placeholder images for demo/avatars
      { protocol: 'https', hostname: 'placehold.co' },
    ],
  },
  experimental: {
    serverComponentsExternalPackages: ['openai', '@neondatabase/serverless'],
  },
  async redirects() {
    return [
      // Handled at Vercel routing layer (no Edge Function cold start)
      { source: '/', destination: '/en', permanent: true },
    ]
  },
  async headers() {
    const csp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' *.vercel-scripts.com va.vercel-scripts.com *.googletagmanager.com *.google-analytics.com pagead2.googlesyndication.com *.googlesyndication.com fundingchoicesmessages.google.com",
      "style-src 'self' 'unsafe-inline' fonts.googleapis.com",
      "font-src 'self' fonts.gstatic.com",
      "img-src 'self' data: blob: *.cdninstagram.com *.fbcdn.net *.tiktokcdn.com i.ytimg.com pbs.twimg.com lh3.googleusercontent.com placehold.co *.googlesyndication.com *.doubleclick.net *.google.com",
      // Sentry tunnel goes through /monitoring (self), BetterStack logs to in.logs.betterstack.com
      "connect-src 'self' *.huggingface.co *.neon.tech *.supabase.co api.stripe.com *.vercel-insights.com va.vercel-scripts.com in.logs.betterstack.com *.google-analytics.com *.analytics.google.com *.doubleclick.net fundingchoicesmessages.google.com",
      "frame-src 'self' js.stripe.com hooks.stripe.com *.googlesyndication.com *.doubleclick.net googleads.g.doubleclick.net fundingchoicesmessages.google.com",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "upgrade-insecure-requests",
    ].join('; ')

    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'Content-Security-Policy', value: csp },
        ],
      },
      {
        source: "/static/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/_next/static/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/:path*.(png|jpg|jpeg|gif|webp|svg|ico)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
        ],
      },
      {
        source: "/(en|es)/(tools|blog)/:path*",
        headers: [
          { key: "Cache-Control", value: "public, s-maxage=7200, stale-while-revalidate=86400" },
        ],
      },
      {
        source: "/(en|es)",
        headers: [
          { key: "Cache-Control", value: "public, s-maxage=7200, stale-while-revalidate=86400" },
        ],
      },
    ]
  },
}

const sentryOptions = {
  // Upload source maps to Sentry on build (requires SENTRY_AUTH_TOKEN)
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  // Route Sentry requests through /monitoring to avoid ad-blockers blocking sentry.io
  tunnelRoute: '/monitoring',
  // Hide source maps from bundle (security)
  hideSourceMaps: true,
  // Silence Sentry build output
  silent: true,
  // Disable Sentry telemetry
  disableLogger: true,
  webpack: {
    // Don't instrument middleware — removes ~148KB from edge bundle (cold start)
    autoInstrumentMiddleware: false,
  },
}

export default withSentryConfig(
  withBundleAnalyzer(withNextIntl(nextConfig)),
  sentryOptions
)
