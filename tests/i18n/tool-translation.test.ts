import { readdirSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { LOCALES, type Locale } from '@/lib/i18n/locales'
import { coreToolRegistry } from '@/lib/tools/registry'
import { installConsoleGuard } from './helpers/console'
import {
    NON_ENGLISH_LOCALES,
    getPath,
    readRawMessages,
    summarize,
    type Json,
    type MessageTree,
} from './helpers/messages'

installConsoleGuard()

const TOOLS_DIR = path.resolve(__dirname, '../../app/[locale]/tools')
const MIN_TOOL_KEYS = 437

type ToolTree = Record<string, Json>
const toolsOf = (locale: Locale): ToolTree => (readRawMessages(locale).tools ?? {}) as ToolTree
const enTools = toolsOf('en')

interface ToolEntry {
    id: string
    namePath: string
    descriptionPath: string
}

// Two shapes coexist in messages: tools.<id>.{name,description} and flat tools.<slug>_name / tools.<slug>_desc
const toolEntries: ToolEntry[] = Object.entries(enTools).flatMap(([key, value]): ToolEntry[] => {
    if (typeof value === 'object' && value !== null && !Array.isArray(value) && 'name' in value && 'description' in value) {
        return [{ id: key, namePath: `${key}.name`, descriptionPath: `${key}.description` }]
    }
    if (key.endsWith('_name') && typeof value === 'string') {
        return [{ id: key.slice(0, -5), namePath: key, descriptionPath: `${key.slice(0, -5)}_desc` }]
    }
    return []
})

function collectStrings(value: Json, at: string): [string, string][] {
    if (typeof value === 'string') return [[at, value]]
    if (Array.isArray(value)) return value.flatMap((v, i) => collectStrings(v, `${at}.${i}`))
    if (value && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => collectStrings(v, `${at}.${k}`))
    return []
}

const text = (locale: Locale, dotted: string): string | undefined => {
    const value = getPath(toolsOf(locale), dotted)
    return typeof value === 'string' ? value : undefined
}

// Titles the English copy legitimately shares with other languages (product names, loanwords)
const NAME_MAY_MATCH_ENGLISH = /^[\p{Lu}\d\s&/+.-]+$/u

const PLACEHOLDER_TEXT = /lorem ipsum|\bTODO\b|\bFIXME\b|\bTBD\b|\bXXX\b|\[\[|\]\]|\{\{|\}\}|\bundefined\b|\bnull\b|\bNaN\b|\[object Object\]/
const KEY_LIKE = /^[a-z0-9_-]+(\.[a-z0-9_-]+)+$/
// Spanish-only function words (not shared with French/German/Italian/Portuguese)
const SPANISH_WORDS = /(?<![\p{L}])(para|tus|los|del|cómo|más|también|puedes|tu contenido)(?![\p{L}])/iu
const SCRIPT: Partial<Record<Locale, RegExp>> = {
    zh: /\p{Script=Han}/u,
    hi: /\p{Script=Devanagari}/u,
    ru: /\p{Script=Cyrillic}/u,
}

describe('tool inventory', () => {
    it(`keeps at least ${MIN_TOOL_KEYS} tool keys in English`, () => {
        expect(Object.keys(enTools).length).toBeGreaterThanOrEqual(MIN_TOOL_KEYS)
        expect(toolEntries.length).toBeGreaterThan(200)
    })

    it('every tool entry has a name and description in English', () => {
        const incomplete = toolEntries.filter(e => !text('en', e.namePath)?.trim() || !text('en', e.descriptionPath)?.trim())
        expect(summarize(incomplete.map(e => e.id))).toEqual({ count: 0, sample: [] })
    })

    it('every core registry tool resolves its nameKey and descriptionKey in English', () => {
        const unresolved = Object.values(coreToolRegistry).flatMap(tool =>
            [tool.nameKey, tool.descriptionKey].filter(k => typeof getPath(enTools, k.replace(/^tools\./, '')) !== 'string'),
        )
        expect(unresolved).toEqual([])
    })

    it('every tool folder resolves a display name in English (else the UI falls back to a title-cased slug)', () => {
        const slugs = readdirSync(TOOLS_DIR, { withFileTypes: true })
            .filter(d => d.isDirectory() && !d.name.startsWith('['))
            .map(d => d.name)
        const resolvable = (slug: string): boolean => {
            const key = slug.replace(/-/g, '_')
            return [`${key}.name`, key, `${slug}_name`].some(k => typeof getPath(enTools, k) === 'string')
        }
        const withoutName = slugs.filter(slug => !resolvable(slug))
        expect(slugs.length).toBeGreaterThan(100)
        expect(summarize(withoutName)).toEqual({ count: 0, sample: [] })
    })
})

describe.each(NON_ENGLISH_LOCALES)('tools in %s', locale => {
    it('defines every English tool key', () => {
        const missing = Object.keys(enTools).filter(key => !(key in toolsOf(locale)))
        expect(summarize(missing)).toEqual({ count: 0, sample: [] })
    })

    it('has a non-empty name and description for every tool', () => {
        const missing = toolEntries.filter(e => !text(locale, e.namePath)?.trim() || !text(locale, e.descriptionPath)?.trim())
        expect(summarize(missing.map(e => e.id))).toEqual({ count: 0, sample: [] })
    })

    it('does not leave names or descriptions in English', () => {
        const untranslated = toolEntries.filter(e => {
            const name = text(locale, e.namePath)
            const description = text(locale, e.descriptionPath)
            return (
                (name !== undefined && name === text('en', e.namePath) && !NAME_MAY_MATCH_ENGLISH.test(name)) ||
                (description !== undefined && description === text('en', e.descriptionPath))
            )
        })
        expect(summarize(untranslated.map(e => e.id))).toEqual({ count: 0, sample: [] })
    })

    it('has no placeholder text, raw keys or debug values in any tool string', () => {
        const offenders = collectStrings(toolsOf(locale), 'tools')
            .filter(([, value]) => PLACEHOLDER_TEXT.test(value) || KEY_LIKE.test(value))
            .map(([key]) => key)
        expect(summarize(offenders)).toEqual({ count: 0, sample: [] })
    })

    it('does not mix Spanish into languages that are not Spanish', () => {
        if (locale === 'es' || locale === 'pt' || locale === 'it') return // Romance languages share these words
        const mixed = toolEntries.filter(e => SPANISH_WORDS.test(text(locale, e.descriptionPath) ?? ''))
        expect(summarize(mixed.map(e => e.id))).toEqual({ count: 0, sample: [] })
    })

    const script = SCRIPT[locale]
    if (script) {
        it('writes names and descriptions in the locale script', () => {
            const wrongScript = toolEntries.filter(
                e => !script.test(text(locale, e.namePath) ?? '') || !script.test(text(locale, e.descriptionPath) ?? ''),
            )
            expect(summarize(wrongScript.map(e => e.id))).toEqual({ count: 0, sample: [] })
        })
    }
})

describe.each(LOCALES)('special characters in %s tool copy', locale => {
    const strings = (): [string, string][] => [
        ...collectStrings(toolsOf(locale), 'tools'),
        ...collectStrings((readRawMessages(locale).tool_pages ?? {}) as MessageTree, 'tool_pages'),
    ]

    it('has no replacement characters, mojibake, lone surrogates or control characters', () => {
        const broken = strings().filter(
            ([, s]) => /�|Ã[\u0080-¿]|â€|Â[ -¿]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]|[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(s),
        )
        expect(summarize(broken.map(([k]) => k))).toEqual({ count: 0, sample: [] })
    })

    it('is NFC-normalised so accents and Devanagari compare and render consistently', () => {
        const unnormalised = strings().filter(([, s]) => s !== s.normalize('NFC'))
        expect(summarize(unnormalised.map(([k]) => k))).toEqual({ count: 0, sample: [] })
    })

    it('keeps the emoji from every English example', () => {
        const emoji = /\p{Extended_Pictographic}/gu
        const enPages = (readRawMessages('en').tool_pages ?? {}) as Record<string, { examples?: string[] }>
        const pages = (readRawMessages(locale).tool_pages ?? {}) as Record<string, { examples?: string[] }>
        const lost: string[] = []
        let examplesChecked = 0
        for (const [tool, page] of Object.entries(enPages)) {
            ;(page.examples ?? []).forEach((example, i) => {
                const expected = example.match(emoji)
                if (!expected) return
                examplesChecked++
                const actual = pages[tool]?.examples?.[i]?.match(emoji)
                if (!actual || expected.join('') !== actual.join('')) lost.push(`${tool}.examples.${i}`)
            })
        }
        expect(examplesChecked).toBeGreaterThan(0)
        expect(summarize(lost)).toEqual({ count: 0, sample: [] })
    })

    it('renders non-Latin text as whole characters (no grapheme is split by an escape)', () => {
        const segmenter = new Intl.Segmenter(locale, { granularity: 'grapheme' })
        for (const [, s] of strings().slice(0, 500)) {
            expect([...segmenter.segment(s)].map(x => x.segment).join('')).toBe(s)
        }
    })
})
