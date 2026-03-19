import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./i18n.ts')

/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      // Permanent canonical redirect: www → non-www
      // Prevents Google indexing duplicate www pages as "redirect pages"
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.viralhighlight.com' }],
        destination: 'https://viralhighlight.com/:path*',
        permanent: true,
      },
    ]
  },
  images: {
    remotePatterns: [
      // User avatars from Google OAuth
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
      // Viral Radar — post thumbnails from social platforms
      { protocol: 'https', hostname: '*.tiktokcdn.com' },
      { protocol: 'https', hostname: '*.cdninstagram.com' },
      { protocol: 'https', hostname: 'i.ytimg.com' },
      { protocol: 'https', hostname: 'pbs.twimg.com' },
      // Placeholder images for demo/avatars
      { protocol: 'https', hostname: 'placehold.co' },
    ],
  },
  experimental: {
    serverComponentsExternalPackages: ['openai', '@neondatabase/serverless'],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
        ],
      },
    ]
  },
}

export default withNextIntl(nextConfig)
