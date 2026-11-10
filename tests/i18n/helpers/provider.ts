import { createElement, type ComponentType, type ReactElement } from 'react'
import { NextIntlClientProvider } from 'next-intl'

// Loosely typed on purpose: tests feed raw JSON trees, which next-intl's strict message types reject
const Provider = NextIntlClientProvider as unknown as ComponentType<Record<string, unknown>>

export function withIntl(props: Record<string, unknown>, ui: ReactElement): ReactElement {
    return createElement(Provider, props, ui)
}
