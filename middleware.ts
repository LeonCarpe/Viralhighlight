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
    // /tools/[slug] requires login; /tools listing page is public
    if (p.startsWith('/tools/')) return true
    return LOGIN_REQUIRED_PREFIXES.some((prefix) => p.startsWith(prefix))
}

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl

    if (!requiresLogin(pathname)) {
        return intlMiddleware(request)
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

    return intlMiddleware(request)
}

export const config = {
    matcher: ['/((?!api|_next|_vercel|auth|.*\\..*).*)'],
}
