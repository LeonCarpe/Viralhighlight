import { readFileSync } from 'node:fs'
import { join } from 'node:path'

export const LOCALES = ['en', 'es', 'it', 'pt', 'fr', 'de', 'zh', 'hi', 'ru'] as const
export type Locale = (typeof LOCALES)[number]

type Messages = Record<string, unknown>
const cache = new Map<Locale, Messages>()

function load(locale: Locale): Messages {
    const hit = cache.get(locale)
    if (hit) return hit
    const data = JSON.parse(readFileSync(join(process.cwd(), 'messages', `${locale}.json`), 'utf8')) as Messages
    cache.set(locale, data)
    return data
}

// Real UI copy from messages/<locale>.json, so selectors survive copy edits and verify translation.
export function t(locale: Locale, path: string): string {
    const value = path.split('.').reduce<unknown>((node, key) => (node as Messages | undefined)?.[key], load(locale))
    if (typeof value !== 'string') throw new Error(`Missing message ${locale}:${path}`)
    return value
}
