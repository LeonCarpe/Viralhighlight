import { describe, expect, it } from 'vitest'
import { createTranslator } from 'next-intl'
import { DEFAULT_LOCALE, LOCALES, isLocale, toLocale, type Locale } from '@/lib/i18n/locales'
import { getServerTranslator, loadMessages } from '@/lib/i18n/messages'
import { installConsoleGuard } from './helpers/console'
import { NON_ENGLISH_LOCALES, extractArgs, extractTags, flatMessages, readRawMessages, summarize } from './helpers/messages'

const guard = installConsoleGuard()

const EXPECTED_LOCALES = ['en', 'es', 'it', 'pt', 'fr', 'de', 'zh', 'hi', 'ru']
const enNamespaces = Object.keys(readRawMessages('en'))
const enFlat = flatMessages('en')

describe('locale registry', () => {
    it('supports exactly the 9 launch locales, English first', () => {
        expect([...LOCALES]).toEqual(EXPECTED_LOCALES)
        expect(DEFAULT_LOCALE).toBe('en')
    })

    it('isLocale / toLocale accept only supported locales', () => {
        for (const locale of LOCALES) expect(isLocale(locale)).toBe(true)
        for (const bad of ['xx', 'EN', 'en-US', '', null, undefined]) {
            expect(isLocale(bad)).toBe(false)
            expect(toLocale(bad)).toBe(DEFAULT_LOCALE)
        }
    })
})

describe.each(LOCALES)('messages/%s.json', locale => {
    it('is valid JSON with a non-empty object per namespace', () => {
        const raw = readRawMessages(locale)
        const emptyNamespaces = Object.entries(raw)
            .filter(([, value]) => typeof value !== 'object' || value === null || Object.keys(value).length === 0)
            .map(([ns]) => ns)
        expect(emptyNamespaces).toEqual([])
    })

    it('defines every namespace present in English', () => {
        const missing = enNamespaces.filter(ns => !(ns in readRawMessages(locale)))
        expect(missing).toEqual([])
    })

    it('has no missing keys relative to English', () => {
        const flat = flatMessages(locale)
        const missing = Object.keys(enFlat).filter(key => !(key in flat))
        expect(summarize(missing)).toEqual({ count: 0, sample: [] })
    })

    it('has no empty or whitespace-only strings', () => {
        const empty = Object.entries(flatMessages(locale))
            .filter(([, value]) => value.trim() === '')
            .map(([key]) => key)
        expect(empty).toEqual([])
    })

    it('loadMessages() resolves with every English namespace', async () => {
        const messages = (await loadMessages(locale)) as Record<string, unknown>
        expect(enNamespaces.filter(ns => !(ns in messages))).toEqual([])
    })
})

describe('placeholders', () => {
    it.each(NON_ENGLISH_LOCALES)('%s keeps the same ICU arguments as English', locale => {
        const flat = flatMessages(locale)
        const mismatched = Object.entries(enFlat)
            .filter(([key, en]) => key in flat && extractArgs(en).join() !== extractArgs(flat[key]).join())
            .map(([key, en]) => ({ key, en: extractArgs(en), [locale]: extractArgs(flat[key]) }))
        expect(summarize(mismatched)).toEqual({ count: 0, sample: [] })
    })

    it.each(NON_ENGLISH_LOCALES)('%s keeps the same rich-text tags as English', locale => {
        const flat = flatMessages(locale)
        const mismatched = Object.entries(enFlat)
            .filter(([key, en]) => key in flat && extractTags(en).join() !== extractTags(flat[key]).join())
            .map(([key, en]) => ({ key, en: extractTags(en), [locale]: extractTags(flat[key]) }))
        expect(summarize(mismatched)).toEqual({ count: 0, sample: [] })
    })

    it.each(LOCALES)('%s formats every parameterised message without errors or leftover braces', locale => {
        const failures: string[] = []
        for (const [key, message] of Object.entries(flatMessages(locale))) {
            const args = extractArgs(message)
            const tags = extractTags(message)
            if (args.length === 0 && tags.length === 0) continue

            const values: Record<string, string | number | ((chunks: string) => string)> = {}
            for (const arg of args) {
                const isNumeric = new RegExp(`\\{\\s*${arg}\\s*,\\s*(plural|selectordinal|number)`).test(message)
                values[arg] = isNumeric ? 2 : `§${arg}§`
            }
            for (const tag of tags) values[tag] = chunks => `[${tag}]${chunks}[/${tag}]`

            const errors: string[] = []
            const t = createTranslator({
                locale,
                messages: { m: message },
                onError: e => errors.push(e.message),
                getMessageFallback: () => '<<fallback>>',
            })
            const output = t.markup('m', values as never)

            const missingValue = args.some(
                arg => typeof values[arg] === 'string' && !output.includes(String(values[arg])) && !message.includes(`{${arg}, select`),
            )
            if (errors.length || output.includes('<<fallback>>') || /[{}]/.test(output) || missingValue) {
                failures.push(`${key}: ${errors[0] ?? output}`)
            }
        }
        expect(summarize(failures)).toEqual({ count: 0, sample: [] })
    })

    it('interpolates the language switcher label in every locale', () => {
        for (const locale of LOCALES) {
            const t = createTranslator({ locale, messages: readRawMessages(locale) as never, namespace: 'nav' as never })
            const label = (t as unknown as (k: string, v: object) => string)('change_language', { language: 'LANG_NAME' })
            expect(label).toContain('LANG_NAME')
            expect(label).not.toMatch(/[{}]/)
        }
    })
})

describe('loadMessages runtime behaviour', () => {
    it('returns English as-is for the default locale', async () => {
        expect(await loadMessages('en')).toEqual(readRawMessages('en'))
    })

    it('overrides English with locale copy', async () => {
        for (const locale of NON_ENGLISH_LOCALES) {
            const messages = (await loadMessages(locale)) as { nav: { tools: string } }
            expect(messages.nav.tools).toBe((readRawMessages(locale).nav as { tools: string }).tools)
        }
    })

    it('fills keys missing from a locale with the English string', async () => {
        const key = 'tools.hook_generator.meta_title'
        const lacking = NON_ENGLISH_LOCALES.filter(locale => !(key in flatMessages(locale)))
        for (const locale of lacking) {
            const merged = (await loadMessages(locale)) as unknown as { tools: Record<string, Record<string, string>> }
            expect(merged.tools.hook_generator.meta_title, locale).toBe(enFlat[key])
        }
    })

    it('caches per locale without cross-contamination or mutating English', async () => {
        const enBefore = JSON.stringify(readRawMessages('en'))
        const order: Locale[] = ['es', 'fr', 'es', 'zh', 'fr', 'en', 'es']
        const seen = new Map<Locale, unknown>()
        for (const locale of order) {
            const messages = await loadMessages(locale)
            if (seen.has(locale)) expect(messages).toBe(seen.get(locale))
            seen.set(locale, messages)
        }
        expect(seen.get('es')).not.toBe(seen.get('fr'))
        expect(JSON.stringify(readRawMessages('en'))).toBe(enBefore)
    })

    it('falls back to English (and logs) when a locale file cannot be loaded', async () => {
        const messages = (await loadMessages('xx' as Locale)) as { nav: { tools: string } }
        expect(messages.nav.tools).toBe((readRawMessages('en').nav as { tools: string }).tools)
        expect(guard.error).toHaveBeenCalledWith(expect.stringContaining('messages/xx.json missing'))
        guard.error.mockClear()
    })
})

describe('server translator', () => {
    it('translates in the requested locale', async () => {
        const [en, es] = await Promise.all([getServerTranslator('en', 'nav'), getServerTranslator('es', 'nav')])
        expect(en('login')).toBe((readRawMessages('en').nav as { login: string }).login)
        expect(es('login')).toBe((readRawMessages('es').nav as { login: string }).login)
    })

    it('returns "namespace.key" for missing keys without throwing or logging', async () => {
        const t = await getServerTranslator('fr', 'nav')
        expect(t('definitely_missing_key')).toBe('nav.definitely_missing_key')
    })
})
