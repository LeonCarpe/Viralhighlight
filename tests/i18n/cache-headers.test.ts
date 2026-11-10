import { describe, expect, it } from 'vitest'
import { LOCALES } from '@/lib/i18n/locales'

interface HeaderRule {
    source: string
    headers: { key: string; value: string }[]
}

async function loadHeaderRules(): Promise<HeaderRule[]> {
    const config = (await import('../../next.config.mjs')).default as { headers?: () => Promise<HeaderRule[]> }
    if (typeof config.headers !== 'function') throw new Error('next.config.mjs exports no headers()')
    return config.headers()
}

// Only the path-to-regexp subset next.config.mjs uses: groups, alternation, ":name*" and literal dots.
function sourceToRegExp(source: string): RegExp {
    const pattern = source.replace(/\./g, '\\.').replace(/\/:\w+\*/g, '(?:/.*)?').replace(/:\w+\*/g, '.*')
    return new RegExp(`^${pattern}$`)
}

function cacheControlFor(rules: HeaderRule[], pathname: string): string[] {
    return rules
        .filter(rule => sourceToRegExp(rule.source).test(pathname))
        .flatMap(rule => rule.headers.filter(h => h.key.toLowerCase() === 'cache-control').map(h => h.value))
}

const LOCALE_PAGES = ['', '/tools', '/tools/hook-generator', '/tools/instagram-bio-for-business', '/blog', '/blog/some-post']

describe('locale-dependent pages are not CDN-cached across languages', () => {
    it.each(LOCALES)('/%s/** pages get s-maxage=0 and nothing longer-lived', async locale => {
        const rules = await loadHeaderRules()
        const offenders = LOCALE_PAGES.map(page => `/${locale}${page}`).flatMap(pathname => {
            const values = cacheControlFor(rules, pathname)
            const ok = values.length === 1 && /s-maxage=0/.test(values[0]) && !/immutable|max-age=[1-9]/.test(values[0])
            return ok ? [] : [{ pathname, values }]
        })
        expect(offenders).toEqual([])
    })

    it('every locale in LOCALES is covered by the cache rule (guards against adding a locale and forgetting next.config.mjs)', async () => {
        const rules = await loadHeaderRules()
        const localeRule = rules.find(rule => rule.source.includes('(tools|blog)'))
        expect(localeRule).toBeDefined()
        const alternation = /\^?\/\(([^)]+)\)/.exec(localeRule!.source)?.[1].split('|') ?? []
        expect([...alternation].sort()).toEqual([...LOCALES].sort())
    })

    it('immutable asset caching does not leak onto locale pages', async () => {
        const rules = await loadHeaderRules()
        const immutable = rules.filter(rule => rule.headers.some(h => /immutable/.test(h.value)))
        for (const rule of immutable) {
            for (const locale of LOCALES) expect(sourceToRegExp(rule.source).test(`/${locale}/tools`)).toBe(false)
        }
    })
})
