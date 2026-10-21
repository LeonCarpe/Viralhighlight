import { type NextRequest, NextResponse } from 'next/server'
import createIntlMiddleware from 'next-intl/middleware'
import { getToken } from 'next-auth/jwt'

const intlMiddleware = createIntlMiddleware({
    locales: ['en', 'es'],
    defaultLocale: 'en',
    localePrefix: 'always',
})

// These prefixes require login. Premium enforcement (viral-library) is done in-page.
const LOGIN_REQUIRED_PREFIXES = ['/dashboard', '/viral-library']

function requiresLogin(pathname: string): boolean {
    const p = pathname.replace(/^\/(en|es)/, '')
    return LOGIN_REQUIRED_PREFIXES.some((prefix) => p.startsWith(prefix))
}

function isAuthPage(pathname: string): boolean {
    const p = pathname.replace(/^\/(en|es)/, '')
    return p.startsWith('/login') || p.startsWith('/signup') || p.startsWith('/dashboard')
}

// Viral Radar is disabled in production: its pages and APIs answer 404
const VIRAL_RADAR_PATH = /^(\/(en|es))?\/(dashboard\/viral-radar|api\/viral-radar)(\/|$)/

export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl
    const host = request.headers.get('host')

    if (VIRAL_RADAR_PATH.test(pathname)) {
        return new NextResponse(null, { status: 404 })
    }

    // 1. Non-WWW to WWW redirect (Domain Unification) — modern standard for SEO
    if (host && !host.startsWith('www.') && !host.includes('localhost') && !host.startsWith('127.0.0.1')) {
        const newUrl = new URL(request.nextUrl.toString())
        newUrl.host = `www.${host}`
        return NextResponse.redirect(newUrl, 308)
    }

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
        const locale = pathname.startsWith('/es') ? 'es' : 'en'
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
