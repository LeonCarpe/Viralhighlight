import { type NextRequest, NextResponse } from 'next/server'
import createIntlMiddleware from 'next-intl/middleware'
import { getToken } from 'next-auth/jwt'
import { DEFAULT_LOCALE, LOCALES, LOCALE_PREFIX, stripLocale } from '@/lib/i18n/locales'

const intlMiddleware = createIntlMiddleware({
    locales: LOCALES,
    defaultLocale: DEFAULT_LOCALE,
    localePrefix: 'always',
})

// These prefixes require login. Premium enforcement (viral-library) is done in-page.
const LOGIN_REQUIRED_PREFIXES = ['/dashboard', '/viral-library']

function requiresLogin(pathname: string): boolean {
    const p = stripLocale(pathname)
    return LOGIN_REQUIRED_PREFIXES.some(prefix => p.startsWith(prefix))
}

function isAuthPage(pathname: string): boolean {
    const p = stripLocale(pathname)
    return p.startsWith('/login') || p.startsWith('/signup') || p.startsWith('/dashboard')
}

// Viral Radar is disabled in production: its pages and APIs answer 404
const VIRAL_RADAR_PATH = /^\/(dashboard\/viral-radar|api\/viral-radar)(\/|$)/

const BLOCKED_COUNTRIES = ['CN', 'SG', 'HK', 'TW']

// Rate limiting for bot detection (requests without referrer)
const REQUEST_COUNTS = new Map<string, { count: number; resetAt: number }>()
const RATE_LIMIT_THRESHOLD = 10
const RATE_LIMIT_WINDOW_MS = 60_000 // 1 minute

function isGoogleBot(userAgent: string): boolean {
    return /Googlebot|Google-Read-Aloud|Bingbot|Slurp|DuckDuckBot|Baiduspider|YandexBot|facebookexternalhit|Twitterbot|LinkedInBot|WhatsApp|Telegram|Slack|curl|wget/i.test(
        userAgent
    )
}

function checkRateLimit(ip: string): boolean {
    const now = Date.now()
    const record = REQUEST_COUNTS.get(ip)

    if (!record || now > record.resetAt) {
        REQUEST_COUNTS.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS })
        return true
    }

    record.count++
    return record.count <= RATE_LIMIT_THRESHOLD
}

export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl

    // Block traffic from data center regions (reduce bot scraping)
    const country = request.headers.get('x-vercel-ip-country') || ''
    if (BLOCKED_COUNTRIES.includes(country) && !pathname.startsWith('/api/')) {
        return new NextResponse('Access denied', { status: 403 })
    }

    // Rate limit bots: block IPs without referrer making >10 requests/min (except known bots like Googlebot)
    const referrer = request.headers.get('referer') || ''
    const userAgent = request.headers.get('user-agent') || ''
    const ip = request.ip || request.headers.get('x-forwarded-for') || 'unknown'

    if (!referrer && !isGoogleBot(userAgent) && !pathname.startsWith('/api/')) {
        if (!checkRateLimit(ip)) {
            return new NextResponse('Too many requests', { status: 429 })
        }
    }

    if (VIRAL_RADAR_PATH.test(stripLocale(pathname))) {
        return new NextResponse(null, { status: 404 })
    }

    // Apex ↔ www unification lives in Vercel's domain settings (www primary). Redirecting here too
    // loops forever whenever the dashboard points the other way.

    if (!requiresLogin(pathname)) {
        const response = intlMiddleware(request)
        // Add noindex header to auth pages to prevent indexing by search engines
        if (isAuthPage(pathname)) {
            response.headers.set('X-Robots-Tag', 'noindex, nofollow')
        }
        return response
    }

    const token = await getToken({
        req: request,
        secret: process.env.NEXTAUTH_SECRET,
    })

    if (!token) {
        const locale = LOCALE_PREFIX.exec(pathname)?.[1] ?? DEFAULT_LOCALE
        const loginUrl = new URL(`/${locale}/login`, request.url)
        loginUrl.searchParams.set('callbackUrl', pathname)
        return NextResponse.redirect(loginUrl)
    }

    const response = intlMiddleware(request)
    // Add noindex header to protected pages
    if (isAuthPage(pathname)) {
        response.headers.set('X-Robots-Tag', 'noindex, nofollow')
    }
    return response
}

export const config = {
    matcher: ['/((?!api|_next|_vercel|auth|.*\\..*).*)', '/api/viral-radar/:path*'],
}
