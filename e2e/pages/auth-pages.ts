import { expect, type Locator, type Page } from '@playwright/test'
import { t, type Locale } from '../support/messages'

abstract class AuthPage {
    constructor(
        protected readonly page: Page,
        protected readonly locale: Locale
    ) {}

    abstract readonly path: string
    readonly email: Locator = this.page.locator('#email')
    readonly password: Locator = this.page.locator('#password')
    readonly submit: Locator = this.page.locator('main form button[type="submit"], form button[type="submit"]').first()
    readonly toast: Locator = this.page.locator('[data-sonner-toast]')

    async goto(query = ''): Promise<void> {
        await this.page.goto(`/${this.locale}/${this.path}${query}`)
        await expect(this.email).toBeVisible()
    }
}

export class LoginPage extends AuthPage {
    readonly path = 'login'

    async login(email: string, password: string): Promise<void> {
        await this.email.fill(email)
        await this.password.fill(password)
        await this.submit.click()
    }

    title(): Locator {
        return this.page.getByRole('heading', { name: t(this.locale, 'auth.login_title') }).first()
    }
}

export class SignupPage extends AuthPage {
    readonly path = 'signup'
    readonly name: Locator = this.page.locator('#name')

    async signUp(name: string, email: string, password: string): Promise<void> {
        await this.name.fill(name)
        await this.email.fill(email)
        await this.password.fill(password)
        await this.submit.click()
    }

    title(): Locator {
        return this.page.getByRole('heading', { name: t(this.locale, 'auth.signup_title') }).first()
    }
}
