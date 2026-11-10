import { createElement, type ComponentProps, type ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { useTranslations } from 'next-intl'
import { describe, expect, it, vi } from 'vitest'
import { LOCALES, LOCALE_NAMES, type Locale } from '@/lib/i18n/locales'
import { loadMessages } from '@/lib/i18n/messages'
import { installConsoleGuard } from './helpers/console'
import { readRawMessages, summarize } from './helpers/messages'
import { withIntl } from './helpers/provider'

vi.mock('next/navigation', () => ({
    usePathname: () => '/en',
    useParams: () => ({}),
    useSearchParams: () => new URLSearchParams(),
    useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
}))
vi.mock('next/link', () => ({
    default: ({ href, children, ...rest }: ComponentProps<'a'> & { href: string }) =>
        createElement('a', { href, ...rest }, children),
}))
vi.mock('next-auth/react', () => ({
    useSession: () => ({ data: null, status: 'unauthenticated' }),
    signIn: vi.fn(),
    signOut: vi.fn(),
}))
vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }))

import Footer from '@/components/Footer'
import Navbar from '@/components/Navbar'
import { LoginForm } from '@/components/auth/LoginForm'

const guard = installConsoleGuard()

// Same fallbacks as i18n.ts so a missing key degrades exactly as in production
async function html(locale: Locale, ui: ReactElement): Promise<string> {
    const messages = await loadMessages(locale)
    return renderToStaticMarkup(
        withIntl(
            {
                locale,
                timeZone: 'UTC',
                messages,
                onError: (e: { code: string }) => {
                    if (e.code !== 'MISSING_MESSAGE') console.error(e)
                },
                getMessageFallback: ({ namespace, key }: { namespace?: string; key: string }) =>
                    [namespace, key].filter(Boolean).join('.'),
            },
            ui
        )
    )
}

const decode = (s: string): string =>
    s
        .replace(/&amp;/g, '&')
        .replace(/&#x27;/g, "'")
        .replace(/&quot;/g, '"')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
const RAW_KEY = /\b(?:nav|navbar|footer|auth|common|errors)\.[a-z_]+(?:\.[a-z_]+)*\b/

describe.each(LOCALES)('Navbar / Footer / LoginForm in %s', locale => {
    const nav = readRawMessages(locale).nav as Record<string, string>
    const navbar = readRawMessages(locale).navbar as Record<string, string>
    const footer = readRawMessages(locale).footer as Record<string, string>
    const auth = readRawMessages(locale).auth as Record<string, string>

    it('Navbar renders the locale copy, locale-prefixed links and no raw keys', async () => {
        const out = decode(await html(locale, createElement(Navbar)))
        for (const text of [nav.tools, nav.pricing, nav.login, navbar.main_navigation])
            expect(out, text).toContain(text)
        expect(out).toContain(`href="/${locale}/tools"`)
        expect(out).not.toMatch(RAW_KEY)
        expect(out).toContain(`aria-label="${nav.change_language.replace('{language}', LOCALE_NAMES[locale])}"`)
    })

    it('Footer renders the locale copy and links', async () => {
        const out = decode(await html(locale, createElement(Footer)))
        for (const text of [footer.platform, footer.privacy, footer.terms, footer.contact])
            expect(out, text).toContain(text)
        expect(out).toContain(`href="/${locale}/privacy"`)
        expect(out).not.toMatch(RAW_KEY)
    })

    it('LoginForm labels, placeholders and button are translated', async () => {
        const out = decode(await html(locale, createElement(LoginForm)))
        for (const text of [auth.email, auth.password, auth.sign_in]) expect(out, text).toContain(text)
        expect(out).not.toMatch(RAW_KEY)
    })
})

describe('chrome is not English in other locales', () => {
    it('Navbar + Footer + LoginForm output differs from English for every other locale', async () => {
        const render = async (l: Locale): Promise<string> =>
            (await html(l, createElement(Navbar))) +
            (await html(l, createElement(Footer))) +
            (await html(l, createElement(LoginForm)))
        const english = (await render('en')).replace(/href="[^"]*"/g, '')
        const same: string[] = []
        for (const locale of LOCALES.filter(l => l !== 'en')) {
            if ((await render(locale)).replace(/href="[^"]*"/g, '') === english) same.push(locale)
        }
        expect(same).toEqual([])
    })
})

describe('missing translation keys degrade gracefully', () => {
    function Probe({ k }: { k: string }): ReactElement {
        const t = useTranslations('nav')
        return createElement('span', null, t(k as never))
    }

    it.each(LOCALES)('%s: a missing key renders "namespace.key" and does not throw or log', async locale => {
        const out = await html(locale, createElement(Probe, { k: 'no_such_key' }))
        expect(out).toBe('<span>nav.no_such_key</span>')
        expect(guard.error).not.toHaveBeenCalled()
    })

    it('a missing key never renders as empty, "undefined" or "null"', async () => {
        for (const k of ['no_such_key', 'a.b.c', 'tools.nested.missing']) {
            const out = await html('ru', createElement(Probe, { k }))
            expect(out).not.toMatch(/<span><\/span>|undefined|null/)
        }
    })

    it('a namespace missing from the locale file still renders English copy (runtime merge)', async () => {
        const messages = (await loadMessages('it')) as unknown as { tools: Record<string, Record<string, string>> }
        expect(messages.tools.hook_generator.meta_title).toBeTruthy()
    })

    it('flags every locale string a user would see in a language other than the locale (fallback leakage)', () => {
        // Strings that exist only because loadMessages() copies them from English at runtime
        const leaks = LOCALES.filter(l => l !== 'en').map(l => {
            const own = readRawMessages(l)
            const en = readRawMessages('en')
            const missingNamespaces = Object.keys(en).filter(ns => !(ns in own))
            return { locale: l, missingNamespaces }
        })
        expect(summarize(leaks.filter(l => l.missingNamespaces.length > 0))).toEqual({ count: 0, sample: [] })
    })
})
