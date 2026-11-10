import { test as base, expect, type Page } from '@playwright/test'
import { LoginPage, SignupPage } from '../pages/auth-pages'
import { Navbar } from '../pages/navbar'
import { createSignedInUser, type TestUser } from './api'
import type { Locale } from './messages'

interface Fixtures {
    appLocale: Locale
    navbar: Navbar
    loginPage: LoginPage
    signupPage: SignupPage
    // Page whose context holds a fresh, signed-in user (created through the API, no UI).
    authed: { page: Page; user: TestUser }
}

export const test = base.extend<Fixtures>({
    appLocale: ['en' as Locale, { option: true }],
    navbar: async ({ page, appLocale }, use) => use(new Navbar(page, appLocale)),
    loginPage: async ({ page, appLocale }, use) => use(new LoginPage(page, appLocale)),
    signupPage: async ({ page, appLocale }, use) => use(new SignupPage(page, appLocale)),
    authed: async ({ page }, use) => use({ page, user: await createSignedInUser(page) }),
})

export { expect }
