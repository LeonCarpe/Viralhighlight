import { LOCALE_TAGS, toLocale } from './locales'

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

// "5 min ago" / "hace 5 min" in the viewer's locale; under justNowMs returns justNowLabel
export function formatTimeAgo(date: string | Date, locale: string, justNowLabel: string, justNowMs = MINUTE): string {
    const diff = Date.now() - new Date(date).getTime()
    if (diff < justNowMs) return justNowLabel
    const rtf = new Intl.RelativeTimeFormat(LOCALE_TAGS[toLocale(locale)], { numeric: 'auto', style: 'narrow' })
    if (diff < HOUR) return rtf.format(-Math.floor(diff / MINUTE), 'minute')
    if (diff < DAY) return rtf.format(-Math.floor(diff / HOUR), 'hour')
    return rtf.format(-Math.floor(diff / DAY), 'day')
}
