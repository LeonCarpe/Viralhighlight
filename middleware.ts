import { type NextRequest, NextResponse } from 'next/server'
import createIntlMiddleware from 'next-intl/middleware'
import { getToken } from 'next-auth/jwt'

const intlMiddleware = createIntlMiddleware({
    locales: ['en', 'es'],
    defaultLocale: 'en',
    localePrefix: 'always',
})

const PROTECTED_PATHS = ['/dashboard']

function isProtectedPath(pathname: string): boolean {
    const withoutLocale = pathname.replace(/^\/(en|es)/, '')
    return PROTECTED_PATHS.some((p) => withoutLocale.startsWith(p))
}

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl

    if (!isProtectedPath(pathname)) {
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
