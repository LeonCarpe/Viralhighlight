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

// Rate limiting for bot detection
const REQUEST_COUNTS = new Map<string, { count: number; resetAt: number }>()
const RATE_LIMIT_THRESHOLD = 50
const RATE_LIMIT_THRESHOLD_SUSPICIOUS = 15 // Stricter for suspicious UA
const RATE_LIMIT_WINDOW_MS = 60_000 // 1 minute

// Legitimate search engine and social media bots
function isGoogleBot(userAgent: string): boolean {
    return /Googlebot|Google-Read-Aloud|Bingbot|Slurp|DuckDuckBot|Baiduspider|YandexBot|facebookexternalhit|Twitterbot|LinkedInBot|WhatsApp|Telegram|Slack/i.test(
        userAgent
    )
}

// Detect malicious or suspicious User-Agents
function isSuspiciousUserAgent(userAgent: string): boolean {
    if (!userAgent || userAgent.length < 10) return true // Too short = suspicious
    // Block headless browsers, scrapers, and CLI tools
    return /headless|curl|wget|python|scrapy|selenium|phantomjs|wkhtmltopdf|jsdom|httpx|requests|urllib|mechanize|go-http-client|java|httpcomponents|okhttp|playframework/i.test(
        userAgent
    )
}

function checkRateLimit(ip: string, isSuspicious: boolean): boolean {
    const now = Date.now()
    const record = REQUEST_COUNTS.get(ip)
    const threshold = isSuspicious ? RATE_LIMIT_THRESHOLD_SUSPICIOUS : RATE_LIMIT_THRESHOLD

    if (!record || now > record.resetAt) {
        if (REQUEST_COUNTS.size > 5000) {
            for (const [key, value] of REQUEST_COUNTS) if (now > value.resetAt) REQUEST_COUNTS.delete(key)
        }
        REQUEST_COUNTS.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS })
        return true
    }

    record.count++
    return record.count <= threshold
}

export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl

    const referrer = request.headers.get('referer') || ''
    const userAgent = request.headers.get('user-agent') || ''
    const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0] || 'unknown'

    // Block suspicious User-Agents (headless browsers, scrapers, CLI tools)
    if (isSuspiciousUserAgent(userAgent)) {
        return new NextResponse('Forbidden', { status: 403 })
    }

    // Rate limit ALL non-search-engine requests (not just referrer-less)
    // Rate limit by IP + User-Agent combo to prevent X-Forwarded-For spoofing
    // <Link> prefetches (dozens per page, e.g. /tools) are not user actions: counting them 429s real visitors
    const isPrefetch =
        request.headers.has('next-router-prefetch') || request.headers.has('next-router-segment-prefetch')
    if (!isGoogleBot(userAgent) && !pathname.startsWith('/api/') && !isPrefetch) {
        const ipKey = `${ip}:${userAgent.slice(0, 50)}`
        if (!checkRateLimit(ipKey, false)) {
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
        // Validate callbackUrl is relative (prevent off-site redirects)
        if (pathname.startsWith('/')) {
            loginUrl.searchParams.set('callbackUrl', pathname)
        }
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
