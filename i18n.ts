import { notFound } from 'next/navigation'
import { getRequestConfig } from 'next-intl/server'
import { DEFAULT_LOCALE, isLocale } from '@/lib/i18n/locales'
import { loadMessages } from '@/lib/i18n/messages'

export default getRequestConfig(async ({ requestLocale }) => {
    const locale = (await requestLocale) ?? DEFAULT_LOCALE
    if (!isLocale(locale)) notFound()

    return {
        locale,
        timeZone: 'UTC',
        messages: await loadMessages(locale),
        onError: (error) => {
            if (error.code !== 'MISSING_MESSAGE') console.error(error)
        },
        getMessageFallback: ({ namespace, key }) => [namespace, key].filter(Boolean).join('.'),
    }
})
