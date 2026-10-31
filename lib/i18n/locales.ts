// Single source of truth for supported locales. Add a locale here, then add messages/<locale>.json
// and lib/blog/i18n/<locale>.ts.
export const LOCALES = ['en', 'es', 'it', 'pt', 'fr', 'de', 'zh', 'hi', 'ru'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'en'

// Native names, for the language switcher
export const LOCALE_NAMES: Record<Locale, string> = {
    en: 'English',
    es: 'Español',
    it: 'Italiano',
    pt: 'Português',
    fr: 'Français',
    de: 'Deutsch',
    zh: '中文',
    hi: 'हिन्दी',
    ru: 'Русский',
}

// English names, for AI prompts ("Write in Italian")
export const LOCALE_ENGLISH_NAMES: Record<Locale, string> = {
    en: 'English',
    es: 'Spanish',
    it: 'Italian',
    pt: 'Brazilian Portuguese',
    fr: 'French',
    de: 'German',
    zh: 'Simplified Chinese',
    hi: 'Hindi',
    ru: 'Russian',
}

// BCP 47 tags for hreflang, <html lang> and Intl formatting
export const LOCALE_TAGS: Record<Locale, string> = {
    en: 'en',
    es: 'es',
    it: 'it',
    pt: 'pt-BR',
    fr: 'fr',
    de: 'de',
    zh: 'zh-Hans',
    hi: 'hi',
    ru: 'ru',
}

// Matches a leading /<locale> segment, e.g. /es/tools → /tools
export const LOCALE_PREFIX = new RegExp(`^/(${LOCALES.join('|')})(?=/|$)`)

export function isLocale(value: string | null | undefined): value is Locale {
    return LOCALES.includes(value as Locale)
}

export function toLocale(value: string | null | undefined): Locale {
    return isLocale(value) ? value : DEFAULT_LOCALE
}

export function stripLocale(pathname: string): string {
    return pathname.replace(LOCALE_PREFIX, '') || '/'
}

// hreflang alternates for a locale-less path ('' for the home page, '/tools/x' otherwise)
export function alternateLanguages(baseUrl: string, path: string): Record<string, string> {
    const entries = LOCALES.map(locale => [LOCALE_TAGS[locale], `${baseUrl}/${locale}${path}`])
    return { ...Object.fromEntries(entries), 'x-default': `${baseUrl}/${DEFAULT_LOCALE}${path}` }
}
