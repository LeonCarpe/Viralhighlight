import { describe, expect, it } from 'vitest'
import { NextRequest } from 'next/server'
import { proxy } from '@/proxy'
import { LOCALES, LOCALE_TAGS, alternateLanguages, stripLocale, type Locale } from '@/lib/i18n/locales'
import { installConsoleGuard } from './helpers/console'

installConsoleGuard()

const BROWSER_UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36'
const ORIGIN = 'http://localhost:3000'

function request(pathname: string, headers: Record<string, string> = {}): NextRequest {
    return new NextRequest(`${ORIGIN}${pathname}`, {
        // referer bypasses the proxy's anonymous-traffic rate limiter, which would make these tests order-dependent
        headers: { 'user-agent': BROWSER_UA, referer: `${ORIGIN}/en`, ...headers },
    })
}

function localeCookie(response: Response): string | undefined {
    return /NEXT_LOCALE=([^;]+)/.exec(response.headers.get('set-cookie') ?? '')?.[1]
}

function redirectPath(response: Response): string | null {
    const location = response.headers.get('location')
    return location ? new URL(location).pathname : null
}

describe('URL carries the locale', () => {
    it.each(LOCALES)('serves /%s/tools without redirecting', async locale => {
        const response = await proxy(request(`/${locale}/tools`))
        expect(response.status).toBeLessThan(300)
        expect(response.headers.get('location')).toBeNull()
    })

    it('redirects a locale-less path to a prefixed one (localePrefix: always)', async () => {
        const response = await proxy(request('/tools'))
        expect(redirectPath(response)).toBe('/en/tools')
    })

    it.each(LOCALES)('switching to /%s/tools/hook-generator keeps the rest of the path', async locale => {
        const response = await proxy(request(`/${locale}/tools/hook-generator`))
        expect(response.headers.get('location')).toBeNull()
        expect(stripLocale(`/${locale}/tools/hook-generator`)).toBe('/tools/hook-generator')
    })
})

describe('locale persists across page loads', () => {
    it.each(LOCALES)('visiting /%s remembers the choice in NEXT_LOCALE', async locale => {
        const response = await proxy(request(`/${locale}`))
        expect(localeCookie(response)).toBe(locale)
    })

    it.each(LOCALES)('a visitor with NEXT_LOCALE=%s landing on / is sent to /%s', async locale => {
        const response = await proxy(request('/', { cookie: `NEXT_LOCALE=${locale}` }))
        expect(redirectPath(response)).toBe(`/${locale}`)
    })

    it('cookie wins over Accept-Language', async () => {
        const response = await proxy(request('/', { cookie: 'NEXT_LOCALE=ru', 'accept-language': 'de-DE,de;q=0.9' }))
        expect(redirectPath(response)).toBe('/ru')
    })

    it.each([
        ['de-DE,de;q=0.9,en;q=0.5', 'de'],
        ['pt-BR,pt;q=0.9', 'pt'],
        ['zh-CN,zh;q=0.9', 'zh'],
        ['ja-JP,ja;q=0.9', 'en'],
    ])('first visit with Accept-Language %s lands on /%s', async (acceptLanguage, expected) => {
        const response = await proxy(request('/', { 'accept-language': acceptLanguage }))
        expect(redirectPath(response)).toBe(`/${expected}`)
    })

    it('ignores a stale/invalid cookie value', async () => {
        const response = await proxy(request('/', { cookie: 'NEXT_LOCALE=klingon' }))
        expect(redirectPath(response)).toBe('/en')
    })
})

describe('switching language', () => {
    const PAIRS: [Locale, Locale][] = [
        ['en', 'es'],
        ['es', 'fr'],
        ['fr', 'zh'],
        ['zh', 'hi'],
        ['hi', 'ru'],
        ['ru', 'en'],
    ]

    it.each(PAIRS)('explicit URL %s -> %s overrides the stored cookie', async (from, to) => {
        const response = await proxy(request(`/${to}/tools`, { cookie: `NEXT_LOCALE=${from}` }))
        expect(response.headers.get('location')).toBeNull()
        expect(localeCookie(response)).toBe(to)
    })

    it('a full A -> B -> A round trip ends on A', async () => {
        let cookie = 'NEXT_LOCALE=de'
        for (const next of ['it', 'de'] as const) {
            const response = await proxy(request(`/${next}`, { cookie, 'x-forwarded-for': '203.0.113.7' }))
            cookie = `NEXT_LOCALE=${localeCookie(response)}`
        }
        expect(cookie).toBe('NEXT_LOCALE=de')
    })
})

describe('hreflang alternates', () => {
    it('lists every locale plus x-default', () => {
        const alternates = alternateLanguages('https://example.com', '/tools/hook-generator')
        for (const locale of LOCALES) {
            expect(alternates[LOCALE_TAGS[locale]]).toBe(`https://example.com/${locale}/tools/hook-generator`)
        }
        expect(alternates['x-default']).toBe('https://example.com/en/tools/hook-generator')
    })
})
