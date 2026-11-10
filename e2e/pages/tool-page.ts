import { expect, type Locator, type Page } from '@playwright/test'
import { t, type Locale } from '../support/messages'

export class ToolPage {
    constructor(
        private readonly page: Page,
        private readonly locale: Locale,
        private readonly slug: string
    ) {}

    readonly main: Locator = this.page.locator('#main-content')
    readonly alert: Locator = this.main.getByRole('alert')

    async goto(): Promise<void> {
        await this.page.goto(`/${this.locale}/tools/${this.slug}`)
        await expect(this.form).toBeVisible()
    }

    get form(): Locator {
        return this.main.locator('form').first()
    }

    // First required field of the tool's form: topic, niche, name... differs per tool, always required.
    async fillPrimaryField(value: string): Promise<void> {
        await this.form.locator('[required]').first().fill(value)
    }

    async generate(): Promise<void> {
        await this.form.locator('button[type="submit"]').click()
    }

    resultsHeading(): Locator {
        return this.main.getByRole('heading', { name: t(this.locale, 'tool_page.results_title') })
    }
}
