import { describe, test, expect, vi } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { LOCALES, isLocale, toLocale, stripLocale, DEFAULT_LOCALE } from '@/lib/i18n/locales'
import { coreToolRegistry } from '@/lib/tools/registry'

const dir = path.resolve(__dirname, '../../../../messages')
type Tree = { [k: string]: unknown }
const read = (l: string) => JSON.parse(fs.readFileSync(path.join(dir, `${l}.json`), 'utf8')) as Tree
const flat = (o: Tree, p = ''): string[] =>
    Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? flat(v as Tree, `${p}${k}.`) : [`${p}${k}`]))
const get = (o: Tree, key: string) => key.split('.').reduce<unknown>((a, k) => (a as Tree | undefined)?.[k], o)

const en = read('en')
const enKeys = flat(en)

describe('bug hunt: locale files', () => {
    test.each(LOCALES.filter((l) => l !== 'en'))('%s.json contains every English key (otherwise users see English text)', (locale) => {
        const keys = new Set(flat(read(locale)))
        const missing = enKeys.filter((k) => !keys.has(k))
        expect(missing.slice(0, 10), `${missing.length} missing`).toEqual([])
    })

    test.each(LOCALES)('%s.json has no empty-string values', (locale) => {
        const j = read(locale)
        const empty = flat(j).filter((k) => get(j, k) === '')
        expect(empty).toEqual([])
    })

    test.each(LOCALES.filter((l) => l !== 'en'))('%s.json has no keys that English lacks (orphans)', (locale) => {
        const set = new Set(enKeys)
        const extra = flat(read(locale)).filter((k) => !set.has(k))
        expect(extra.slice(0, 10), `${extra.length} orphan keys`).toEqual([])
    })

    test('every core tool has name and description in English', () => {
        const missing = Object.values(coreToolRegistry).flatMap((t) => [t.nameKey, t.descriptionKey]).filter((k) => typeof get(en, k) !== 'string')
        expect(missing).toEqual([])
    })
})

describe('bug hunt: loadMessages fallback', () => {
    test.each(LOCALES)('%s merged messages resolve every English key', async (locale) => {
        const { loadMessages } = await import('@/lib/i18n/messages')
        const merged = (await loadMessages(locale)) as unknown as Tree
        const missing = enKeys.filter((k) => typeof get(merged, k) === 'undefined')
        expect(missing).toEqual([])
    })

    test('merging does not mutate the English source of truth', async () => {
        const { loadMessages } = await import('@/lib/i18n/messages')
        const before = JSON.stringify(en)
        await loadMessages('es')
        await loadMessages('zh')
        expect(JSON.stringify((await loadMessages('en')))).toBe(before)
    })

    test('returned messages for one locale do not alias nested objects of English', async () => {
        const { loadMessages } = await import('@/lib/i18n/messages')
        const es = (await loadMessages('es')) as unknown as Tree
        const enMsgs = (await loadMessages('en')) as unknown as Tree
        const firstTop = Object.keys(enMsgs).find((k) => typeof enMsgs[k] === 'object')!
        expect(es[firstTop]).not.toBe(enMsgs[firstTop])
    })
})

describe('bug hunt: locale helpers never return undefined', () => {
    test.each([undefined, null, '', 'EN', 'en-US', 'xx', 'toString', '__proto__', ' es'])('toLocale(%j) falls back to the default', (input) => {
        const result = toLocale(input as string | null | undefined)
        expect(result).toBe(DEFAULT_LOCALE)
        expect(isLocale(result)).toBe(true)
    })

    test.each(['toString', 'constructor', '__proto__', 'length', '0'])('isLocale(%j) is false', (s) => {
        expect(isLocale(s)).toBe(false)
    })

    test.each([
        ['/es', '/'],
        ['/es/', '/'],
        ['/es/tools', '/tools'],
        ['/espanol', '/espanol'],
        ['/tools/es', '/tools/es'],
        ['', '/'],
    ])('stripLocale(%j) -> %j', (input, expected) => {
        expect(stripLocale(input)).toBe(expected)
    })
})
