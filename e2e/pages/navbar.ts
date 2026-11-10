import type { Locator, Page } from '@playwright/test'
import { t, type Locale } from '../support/messages'

export class Navbar {
    constructor(
        private readonly page: Page,
        private readonly locale: Locale
    ) {}

    private get isMobile(): boolean {
        return (this.page.viewportSize()?.width ?? 1280) < 768
    }

    private get mobileMenu(): Locator {
        return this.page.locator('#mobile-menu')
    }

    async openMobileMenu(): Promise<void> {
        if (!this.isMobile || (await this.mobileMenu.isVisible())) return
        // aria-controls keeps this locale-independent: the label changes after a language switch.
        await this.page.locator('button[aria-controls="mobile-menu"]').click()
        await this.mobileMenu.waitFor()
    }

    get loginLink(): Locator {
        return this.page.locator(`a[href="/${this.locale}/login"]:visible`).first()
    }

    async signOut(userName: string): Promise<void> {
        if (this.isMobile) {
            await this.openMobileMenu()
        } else {
            await this.page.locator('header nav button', { hasText: userName.split(' ')[0] }).click()
        }
        await this.page.getByRole('button', { name: t(this.locale, 'navbar.sign_out') }).click()
    }

    async switchLanguage(target: Locale): Promise<void> {
        await this.openMobileMenu()
        const scope = this.isMobile ? this.mobileMenu : this.page.locator('header')
        await scope.locator('button[aria-label][aria-haspopup="menu"]').click()
        await this.page.locator(`a[hreflang][href^="/${target}"]`).first().click()
    }
}
