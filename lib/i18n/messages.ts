import { createTranslator } from 'next-intl'
import en from '@/messages/en.json'
import { DEFAULT_LOCALE, type Locale } from './locales'

export type Messages = typeof en
type Tree = { [key: string]: unknown }

function isTree(value: unknown): value is Tree {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
}

// Locale messages win; anything missing falls back to English
function deepMerge(base: Tree, override: Tree): Tree {
    const merged: Tree = { ...base }
    for (const [key, value] of Object.entries(override)) {
        const current = merged[key]
        merged[key] = isTree(current) && isTree(value) ? deepMerge(current, value) : value
    }
    return merged
}

const cache = new Map<Locale, Messages>()

export async function loadMessages(locale: Locale): Promise<Messages> {
    if (locale === DEFAULT_LOCALE) return en
    const cached = cache.get(locale)
    if (cached) return cached
    let localeMessages: Tree = {}
    try {
        localeMessages = (await import(`../../messages/${locale}.json`)).default
    } catch {
        console.error(`[i18n] messages/${locale}.json missing, using English`)
    }
    const merged = deepMerge(en as Tree, localeMessages) as Messages
    cache.set(locale, merged)
    return merged
}

// For code outside a request scope (emails, cron jobs, API routes)
export async function getServerTranslator(locale: Locale, namespace?: string) {
    const messages = await loadMessages(locale)
    return createTranslator({
        locale,
        messages,
        namespace: namespace as never,
        onError: () => {},
        getMessageFallback: ({ namespace: ns, key }) => [ns, key].filter(Boolean).join('.'),
    }) as unknown as ServerTranslator
}

export interface ServerTranslator {
    (key: string, values?: Record<string, string | number | Date>): string
    raw(key: string): unknown
    markup(key: string, values?: Record<string, string | number | Date | ((chunks: string) => string)>): string
    has(key: string): boolean
}
