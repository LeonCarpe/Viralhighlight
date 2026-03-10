import en from '../messages/en.json'

type Messages = typeof en

declare global {
    // Merged with next-intl's IntlMessages so that useTranslations() calls
    // are fully typed, eliminating the need for "as any" casts.
    interface IntlMessages extends Messages {}
}
