import type { Locator, Page } from '@playwright/test'
import { t, type Locale } from '../support/messages'

export class HistoryPage {
    constructor(
        private readonly page: Page,
        private readonly locale: Locale
    ) {}

    readonly heading: Locator = this.page.getByRole('heading', { name: t(this.locale, 'history_page.generation_history') })
    readonly emptyState: Locator = this.page.getByRole('heading', { name: t(this.locale, 'history_page.no_generations_yet') })

    async goto(): Promise<void> {
        await this.page.goto(`/${this.locale}/dashboard/history`)
    }
}
