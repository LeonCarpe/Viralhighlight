import { notFound } from 'next/navigation'
import { getRequestConfig } from 'next-intl/server'

const locales = ['en', 'es']

export default getRequestConfig(async ({ requestLocale }) => {
    const locale = (await requestLocale) ?? 'en'
    if (!locales.includes(locale)) notFound()

    return {
        locale,
        messages: (await import(`./messages/${locale}.json`)).default,
        onError: (error) => {
            if (error.code !== 'MISSING_MESSAGE') console.error(error)
        },
        getMessageFallback: ({ namespace, key }) => [namespace, key].filter(Boolean).join('.'),
    }
})
