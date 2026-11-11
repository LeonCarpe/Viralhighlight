import { createTranslator } from 'next-intl'
import en from '@/messages/en.json'
import es from '@/messages/es.json'
import fr from '@/messages/fr.json'
import it from '@/messages/it.json'
import pt from '@/messages/pt.json'
import de from '@/messages/de.json'
import zh from '@/messages/zh.json'
import hi from '@/messages/hi.json'
import ru from '@/messages/ru.json'
import { DEFAULT_LOCALE, type Locale } from './locales'

export type Messages = typeof en
type Tree = { [key: string]: unknown }

const messagesByLocale: Record<Locale, Tree> = { en, es, fr, it, pt, de, zh, hi, ru }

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
    if (locale === DEFAULT_LOCALE) return en as Messages
    if (cache.has(locale)) return cache.get(locale)!
    const localeMessages = messagesByLocale[locale]
    if (!localeMessages) {
        console.warn(`[i18n] No messages found for locale: ${locale}, using English`)
        return en as Messages
    }
    const merged = deepMerge(en as Tree, localeMessages as Tree) as Messages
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
