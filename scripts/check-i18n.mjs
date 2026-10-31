#!/usr/bin/env node
// Reports message keys missing/extra vs messages/en.json and blog slugs missing vs lib/blog/i18n/en.ts.
// Exits 1 only when en or es are missing message keys; other locales are reported.
// Usage: node scripts/check-i18n.mjs [--verbose]
import { readFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const STRICT = new Set(['en', 'es'])
const verbose = process.argv.includes('--verbose')

const localesSrc = readFileSync(join(ROOT, 'lib/i18n/locales.ts'), 'utf8')
const LOCALES = [...localesSrc.match(/LOCALES = \[([^\]]+)\]/)[1].matchAll(/'([a-z-]+)'/g)].map(m => m[1])

function flatten(value, prefix = '', out = new Map()) {
    if (value !== null && typeof value === 'object') {
        for (const [key, child] of Object.entries(value)) flatten(child, prefix ? `${prefix}.${key}` : key, out)
    } else {
        out.set(prefix, value)
    }
    return out
}

function readJson(file) {
    return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null
}

// Slugs whose copy has the given field, e.g. { 'my-post': ['title', 'excerpt', ...] }
function blogFields(locale) {
    const file = join(ROOT, 'lib/blog/i18n', `${locale}.ts`)
    if (!existsSync(file)) return null
    const src = readFileSync(file, 'utf8')
    const result = new Map()
    const entries = src.split(/\n    '([a-z0-9-]+)': \{\n/)
    for (let i = 1; i < entries.length; i += 2) {
        const fields = [...entries[i + 1].matchAll(/^ {8}(title|excerpt|category|content):/gm)].map(m => m[1])
        result.set(entries[i], fields)
    }
    return result
}

const show = list => (verbose ? list : list.slice(0, 10)).join('\n      ') + (!verbose && list.length > 10 ? `\n      … ${list.length - 10} more (use --verbose)` : '')

const en = flatten(readJson(join(ROOT, 'messages/en.json')))
const enBlog = blogFields('en')
let failed = false

console.log(`messages/en.json: ${en.size} keys · lib/blog/i18n/en.ts: ${enBlog.size} posts\n`)

for (const locale of LOCALES) {
    if (locale === 'en') continue
    const raw = readJson(join(ROOT, 'messages', `${locale}.json`))
    const messages = raw ? flatten(raw) : new Map()
    const missing = [...en.keys()].filter(key => !messages.has(key))
    const extra = [...messages.keys()].filter(key => !en.has(key))
    const blog = blogFields(locale) ?? new Map()
    const missingSlugs = [...enBlog.keys()].filter(slug => !blog.has(slug))
    const partialSlugs = [...enBlog.entries()]
        .filter(([slug, fields]) => blog.has(slug) && fields.some(f => !blog.get(slug).includes(f)))
        .map(([slug, fields]) => `${slug} (${fields.filter(f => !blog.get(slug).includes(f)).join(', ')})`)

    const ok = missing.length === 0 && extra.length === 0
    console.log(`[${locale}] messages: ${ok ? 'OK' : `${missing.length} missing, ${extra.length} extra`}${raw ? '' : ' (file missing)'}` +
        ` · blog: ${missingSlugs.length ? `${missingSlugs.length} slugs missing` : 'all slugs present'}` +
        `${partialSlugs.length ? `, ${partialSlugs.length} partial` : ''}`)
    if (missing.length) console.log(`    missing keys:\n      ${show(missing)}`)
    if (extra.length) console.log(`    extra keys:\n      ${show(extra)}`)
    if (missingSlugs.length && verbose) console.log(`    missing slugs:\n      ${show(missingSlugs)}`)
    if (partialSlugs.length && verbose) console.log(`    partial slugs (fall back to English):\n      ${show(partialSlugs)}`)

    if (STRICT.has(locale) && missing.length) failed = true
}

process.exit(failed ? 1 : 0)
