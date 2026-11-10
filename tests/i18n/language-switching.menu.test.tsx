// @vitest-environment jsdom
import { createElement, act, type ComponentProps, type ReactElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { useTranslations } from 'next-intl'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { LOCALES, LOCALE_NAMES, LOCALE_TAGS, type Locale } from '@/lib/i18n/locales'
import { installConsoleGuard } from './helpers/console'
import { readRawMessages } from './helpers/messages'
import { withIntl } from './helpers/provider'
import { sampleMessagesWithFallback } from './fixtures/sample-messages'

let mockPathname = '/en'
vi.mock('next/navigation', () => ({ usePathname: () => mockPathname }))
vi.mock('next/link', () => ({
    default: ({ href, children, ...rest }: ComponentProps<'a'> & { href: string }) => createElement('a', { href, ...rest }, children),
}))

import LanguageMenu from '@/components/LanguageMenu'

installConsoleGuard()

let root: Root | null = null
let container: HTMLElement | null = null

beforeAll(() => {
    ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
    // Radix positions the menu with floating-ui, which needs these; jsdom has neither
    globalThis.ResizeObserver ??= class {
        observe() {}
        unobserve() {}
        disconnect() {}
    }
    // jsdom would log "Not implemented: navigation" when a link is clicked
    document.addEventListener('click', event => event.preventDefault())
})

afterEach(() => {
    act(() => root?.unmount())
    container?.remove()
    root = null
    container = null
    document.body.innerHTML = ''
})

function render(ui: ReactElement, locale: Locale, pathname: string): void {
    mockPathname = pathname
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
    act(() => {
        root!.render(
            withIntl({ locale, messages: sampleMessagesWithFallback(locale) }, ui),
        )
    })
}

function openMenu(): void {
    const trigger = document.querySelector<HTMLElement>('button[aria-haspopup="menu"]')
    expect(trigger).not.toBeNull()
    act(() => {
        trigger!.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, cancelable: true, button: 0 }))
    })
}

function menuLinks(): HTMLAnchorElement[] {
    return [...document.querySelectorAll<HTMLAnchorElement>('[role="menuitem"]')]
}

describe.each(['desktop', 'mobile'] as const)('LanguageMenu (%s)', variant => {
    it('lists every supported language by its native name', () => {
        render(createElement(LanguageMenu, { variant }), 'en', '/en')
        openMenu()
        expect(menuLinks().map(a => a.textContent)).toEqual(LOCALES.map(l => LOCALE_NAMES[l]))
    })

    it.each(LOCALES)('on /%s/tools/hook-generator every link swaps only the locale segment', current => {
        render(createElement(LanguageMenu, { variant }), current, `/${current}/tools/hook-generator`)
        openMenu()
        expect(menuLinks().map(a => a.getAttribute('href'))).toEqual(LOCALES.map(l => `/${l}/tools/hook-generator`))
    })

    it('links the home page to bare /<locale> (no trailing slash)', () => {
        render(createElement(LanguageMenu, { variant }), 'es', '/es')
        openMenu()
        expect(menuLinks().map(a => a.getAttribute('href'))).toEqual(LOCALES.map(l => `/${l}`))
    })

    it('marks only the current language with aria-current and tags each link with its BCP 47 language', () => {
        render(createElement(LanguageMenu, { variant }), 'pt', '/pt/pricing')
        openMenu()
        const links = menuLinks()
        expect(links.filter(a => a.getAttribute('aria-current') === 'true').map(a => a.textContent)).toEqual([LOCALE_NAMES.pt])
        expect(links.map(a => a.getAttribute('lang'))).toEqual(LOCALES.map(l => LOCALE_TAGS[l]))
        expect(links.map(a => a.getAttribute('hreflang'))).toEqual(LOCALES.map(l => LOCALE_TAGS[l]))
    })

    it.each(LOCALES)('trigger label is announced in %s and names the active language', locale => {
        render(createElement(LanguageMenu, { variant }), locale, `/${locale}`)
        const label = document.querySelector('button[aria-haspopup="menu"]')?.getAttribute('aria-label') ?? ''
        const template = (readRawMessages(locale).nav as { change_language: string }).change_language
        expect(label).toBe(template.replace('{language}', LOCALE_NAMES[locale]))
    })
})

describe('LanguageMenu interaction', () => {
    it('mobile variant calls onNavigate when a language is chosen', () => {
        const onNavigate = vi.fn()
        render(createElement(LanguageMenu, { variant: 'mobile', onNavigate }), 'en', '/en/tools')
        openMenu()
        act(() => menuLinks()[1].click())
        expect(onNavigate).toHaveBeenCalledTimes(1)
    })
})

describe('content translates when the locale changes', () => {
    function Probe(): ReactElement {
        const nav = useTranslations('nav')
        const footer = useTranslations('footer')
        return createElement('p', { id: 'probe' }, `${nav('login')}|${nav('signup')}|${footer('privacy')}`)
    }

    const probeText = (): string => document.getElementById('probe')?.textContent ?? ''

    it('renders locale-specific copy for each locale', () => {
        const seen = new Map<string, Locale>()
        for (const locale of LOCALES) {
            render(createElement(Probe), locale, `/${locale}`)
            const raw = readRawMessages(locale) as { nav: Record<string, string>; footer: Record<string, string> }
            expect(probeText()).toBe(`${raw.nav.login}|${raw.nav.signup}|${raw.footer.privacy}`)
            expect(seen.has(probeText()), `${locale} duplicates ${seen.get(probeText())}`).toBe(false)
            seen.set(probeText(), locale)
            act(() => root?.unmount())
            container?.remove()
        }
    })

    it('re-renders in place when the provider locale changes (client-side navigation)', () => {
        render(createElement(Probe), 'en', '/en')
        const before = probeText()
        act(() => {
            root!.render(withIntl({ locale: 'de', messages: sampleMessagesWithFallback('de') }, createElement(Probe)))
        })
        expect(probeText()).not.toBe(before)
        expect(probeText()).toContain((readRawMessages('de').nav as { login: string }).login)
    })
})
