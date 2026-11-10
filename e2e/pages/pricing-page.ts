import type { Locator, Page } from '@playwright/test'
import { t, type Locale } from '../support/messages'

export class PricingPage {
    constructor(
        private readonly page: Page,
        private readonly locale: Locale
    ) {}

    get buyButton(): Locator {
        return this.page.getByRole('button', { name: t(this.locale, 'pricing_page.buy_now') })
    }

    async goto(): Promise<void> {
        // The buy handler branches on useSession(); clicking before it resolves wrongly sends signed-in users to signup.
        const session = this.page.waitForResponse(r => r.url().includes('/api/auth/session'))
        await this.page.goto(`/${this.locale}/pricing`)
        await session
        await this.buyButton.waitFor()
    }
}
