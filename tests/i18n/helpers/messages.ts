import { readFileSync } from 'node:fs'
import path from 'node:path'
import { LOCALES, type Locale } from '@/lib/i18n/locales'

export type Json = string | number | boolean | null | Json[] | { [key: string]: Json }
export type MessageTree = { [key: string]: Json }

const MESSAGES_DIR = path.resolve(__dirname, '../../../messages')
const rawCache = new Map<Locale, MessageTree>()
const flatCache = new Map<Locale, Record<string, string>>()

export const NON_ENGLISH_LOCALES = LOCALES.filter(l => l !== 'en')

/** Parsed messages/<locale>.json, without the runtime English fallback merge. */
export function readRawMessages(locale: Locale): MessageTree {
    const cached = rawCache.get(locale)
    if (cached) return cached
    const parsed = JSON.parse(readFileSync(path.join(MESSAGES_DIR, `${locale}.json`), 'utf8')) as MessageTree
    rawCache.set(locale, parsed)
    return parsed
}

function flattenInto(value: Json, prefix: string, out: Record<string, string>): void {
    if (typeof value === 'string') {
        out[prefix] = value
    } else if (Array.isArray(value)) {
        value.forEach((item, index) => flattenInto(item, `${prefix}.${index}`, out))
    } else if (value !== null && typeof value === 'object') {
        for (const [key, child] of Object.entries(value)) {
            flattenInto(child, prefix ? `${prefix}.${key}` : key, out)
        }
    }
}

/** Every string leaf keyed by dotted path (array items use their index). */
export function flatMessages(locale: Locale): Record<string, string> {
    const cached = flatCache.get(locale)
    if (cached) return cached
    const out: Record<string, string> = {}
    flattenInto(readRawMessages(locale), '', out)
    flatCache.set(locale, out)
    return out
}

export function getPath(tree: Json, dotted: string): Json | undefined {
    let node: Json | undefined = tree
    for (const part of dotted.split('.')) {
        if (node === null || typeof node !== 'object') return undefined
        node = (node as { [key: string]: Json })[part]
    }
    return node
}

/** Top-level ICU argument names ("{count}", "{n, plural, ...}"); nested branches are ignored. */
export function extractArgs(message: string): string[] {
    const args = new Set<string>()
    let depth = 0
    for (let i = 0; i < message.length; i++) {
        const ch = message[i]
        if (ch === '{') {
            if (depth === 0) {
                const match = /^\{\s*([\w-]+)\s*[,}]/.exec(message.slice(i))
                if (match) args.add(match[1])
            }
            depth++
        } else if (ch === '}') {
            depth = Math.max(0, depth - 1)
        }
    }
    return [...args].sort()
}

/** Rich-text tag names ("<link>…</link>"). */
export function extractTags(message: string): string[] {
    return [...new Set([...message.matchAll(/<\/?([a-zA-Z][\w-]*)>/g)].map(m => m[1]))].sort()
}

/** Keeps assertion diffs readable: total count plus the first few offenders. */
export function summarize<T>(items: readonly T[], sample = 8): { count: number; sample: T[] } {
    return { count: items.length, sample: items.slice(0, sample) }
}
