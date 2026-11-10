import type { Locale } from '@/lib/i18n/locales'
import { readRawMessages, type MessageTree } from '../helpers/messages'

/** Namespaces the shared chrome (navbar, footer, language menu, auth form) renders. */
export const CHROME_NAMESPACES = ['nav', 'navbar', 'footer', 'auth', 'errors', 'common'] as const

/** Small slice of the real messages/<locale>.json so component tests stay fast and in sync with prod copy. */
export function sampleMessages(locale: Locale, namespaces: readonly string[] = CHROME_NAMESPACES): MessageTree {
    const raw = readRawMessages(locale)
    return Object.fromEntries(namespaces.filter(ns => ns in raw).map(ns => [ns, raw[ns]]))
}

/** Same slice, English-filled where the locale lacks a namespace (mirrors loadMessages' fallback). */
export function sampleMessagesWithFallback(locale: Locale, namespaces: readonly string[] = CHROME_NAMESPACES): MessageTree {
    return { ...sampleMessages('en', namespaces), ...sampleMessages(locale, namespaces) }
}
