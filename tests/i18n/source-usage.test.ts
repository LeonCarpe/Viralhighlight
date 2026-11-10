import { readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { LOCALES } from '@/lib/i18n/locales'
import { installConsoleGuard } from './helpers/console'
import { getPath, readRawMessages, summarize } from './helpers/messages'

installConsoleGuard()

const ROOT = path.resolve(__dirname, '../..')
const SOURCE_DIRS = ['app', 'components', 'lib']

function walk(dir: string): string[] {
    return readdirSync(dir).flatMap(name => {
        if (name === 'node_modules' || name === '.next') return []
        const full = path.join(dir, name)
        if (statSync(full).isDirectory()) return walk(full)
        return /\.(tsx?|jsx?)$/.test(name) && !name.endsWith('.d.ts') ? [full] : []
    })
}

const files = SOURCE_DIRS.flatMap(dir => walk(path.join(ROOT, dir)))

interface KeyUse {
    file: string
    /** Every namespace the same variable name is bound to in the file (functions often reuse `t`). */
    namespaces: string[]
    key: string
}

/**
 * Literal t('key') calls bound to a known namespace; dynamic (template/variable) keys are out of scope.
 * A variable name can be rebound per function, so a key counts as present if ANY of its namespaces has it.
 */
function extractKeyUses(file: string): KeyUse[] {
    const source = readFileSync(file, 'utf8')
    const bindings = new Map<string, Set<string>>()
    const addBinding = (name: string, namespace: string): void => {
        const set = bindings.get(name) ?? new Set<string>()
        set.add(namespace)
        bindings.set(name, set)
    }
    const NAMESPACE_ARG = `\\(\\s*(?:'([^']*)'|"([^"]*)"|\\{[^}]*namespace:\\s*['"]([^'"]+)['"][^}]*\\})?\\s*\\)`
    const bind = new RegExp(`(?:const|let)\\s+(\\w+)\\s*=\\s*(?:await\\s+)?(?:useTranslations|getTranslations)${NAMESPACE_ARG}`, 'g')
    for (const m of source.matchAll(bind)) addBinding(m[1], m[2] ?? m[3] ?? m[4] ?? '')

    // const [a, b] = await Promise.all([getTranslations(...), getTranslations(...)])
    const parallel = /const\s+\[([^\]]+)\]\s*=\s*await\s+Promise\.all\(\[([\s\S]*?)\]\)/g
    for (const m of source.matchAll(parallel)) {
        const names = m[1].split(',').map(n => n.trim())
        const namespaces = [...m[2].matchAll(new RegExp(`getTranslations${NAMESPACE_ARG}`, 'g'))].map(x => x[1] ?? x[2] ?? x[3] ?? '')
        names.forEach((name, i) => name && namespaces[i] !== undefined && addBinding(name, namespaces[i]))
    }

    const uses: KeyUse[] = []
    for (const [name, namespaces] of bindings) {
        const call = new RegExp(`(?<![\\w.])${name}(?:\\.(?:rich|raw|markup|has))?\\(\\s*(['"])([A-Za-z0-9_.-]+)\\1`, 'g')
        for (const m of source.matchAll(call)) uses.push({ file: path.relative(ROOT, file), namespaces: [...namespaces], key: m[2] })
    }
    return uses
}

const presentIn = (tree: ReturnType<typeof readRawMessages>, u: KeyUse): boolean =>
    u.namespaces.some(ns => getPath(tree, ns ? `${ns}.${u.key}` : u.key) !== undefined)
const label = (u: KeyUse): string => `${u.file}: ${u.namespaces.map(ns => (ns ? `${ns}.` : '') + u.key).join(' | ')}`

const keyUses = files.flatMap(extractKeyUses)

describe('translation keys referenced from source', () => {
    it('finds a meaningful number of t() calls (guards the extractor itself)', () => {
        expect(keyUses.length).toBeGreaterThan(300)
    })

    it('every literal key exists in English', () => {
        const en = readRawMessages('en')
        const missing = keyUses.filter(u => !presentIn(en, u))
        expect(summarize(missing.map(label), 12)).toEqual({ count: 0, sample: [] })
    })

    it.each(LOCALES.filter(l => l !== 'en'))('every literal key is translated in %s (not just inherited from English)', locale => {
        const raw = readRawMessages(locale)
        const missing = keyUses.filter(u => !presentIn(raw, u))
        expect(summarize([...new Set(missing.map(label))], 12)).toEqual({ count: 0, sample: [] })
    })
})

describe('statically rendered pages', () => {
    const pages = files.filter(f => f.endsWith(`${path.sep}page.tsx`) && f.includes(`${path.sep}[locale]${path.sep}`))

    it('every force-static / generateStaticParams page calls setRequestLocale (else it renders in English under every /<locale>/ URL)', () => {
        const offenders = pages
            .map(f => ({ f, src: readFileSync(f, 'utf8') }))
            .filter(({ src }) => /force-static|generateStaticParams/.test(src) && !/setRequestLocale\(/.test(src))
            .map(({ f }) => path.relative(ROOT, f))
        expect(offenders).toEqual([])
    })

    it('server pages translate with an explicit locale or after setRequestLocale', () => {
        const offenders = pages
            .map(f => ({ f, src: readFileSync(f, 'utf8') }))
            .filter(({ src }) => !/^['"]use client['"]/.test(src) && /getTranslations\(\s*\{/.test(src) && !/locale/.test(src))
            .map(({ f }) => path.relative(ROOT, f))
        expect(offenders).toEqual([])
    })
})

describe('hard-coded user-facing English', () => {
    it('JSX in app/[locale] pages and components has no bare English sentences (i18n obligatory per CLAUDE.md)', () => {
        const jsxText = />\s*([A-Z][a-z]+(?:\s+[a-z]+){2,}[^<>{}]*)\s*</g
        const hits = files
            .filter(f => f.endsWith('.tsx') && !/design-systems|mockup/.test(f))
            .flatMap(f => [...readFileSync(f, 'utf8').matchAll(jsxText)].map(m => `${path.relative(ROOT, f)}: ${m[1].trim().slice(0, 50)}`))
        expect(summarize(hits, 12)).toEqual({ count: 0, sample: [] })
    })
})
