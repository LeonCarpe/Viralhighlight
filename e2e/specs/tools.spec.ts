import { test, expect } from '../support/fixtures'
import { FAKE_ITEMS, mockGenerate } from '../support/mocks'
import { ToolPage } from '../pages/tool-page'
import { LOCALES, t, type Locale } from '../support/messages'

const TOOLS = [
    'script-generator',
    'hook-generator',
    'hashtag-generator',
    'title-generator',
    'caption-generator',
    'video-ideas',
    'bio-generator',
] as const

const SAMPLE_LOCALES: readonly Locale[] = ['en', 'es', 'zh']

// Generation API is stubbed: these cover UI wiring and request contract, not model output.
for (const slug of TOOLS) {
    for (const locale of SAMPLE_LOCALES) {
        test(`${slug} [${locale}] sends slug+locale and renders results`, async ({ page }) => {
            const { calls } = await mockGenerate(page)
            const tool = new ToolPage(page, locale, slug)
            await tool.goto()
            await tool.fillPrimaryField('fitness for busy parents')
            await tool.generate()

            for (const item of FAKE_ITEMS) await expect(tool.main.getByText(item)).toBeVisible()
            expect(calls).toHaveLength(1)
            expect(calls[0]).toMatchObject({ toolSlug: slug, locale })
            expect(Object.values(calls[0].input)).toContain('fitness for busy parents')
        })
    }
}

test.describe('hook-generator in every locale', () => {
    for (const locale of LOCALES) {
        test(`[${locale}] page and submit button are translated`, async ({ page }) => {
            const { calls } = await mockGenerate(page)
            const tool = new ToolPage(page, locale, 'hook-generator')
            await tool.goto()
            await expect(tool.form.getByRole('button', { name: t(locale, 'tool_page.generate_button') })).toBeVisible()
            await expect(page.locator('html')).toHaveAttribute('lang', /.+/)
            await tool.fillPrimaryField('cooking')
            await tool.generate()
            await expect(tool.resultsHeading()).toBeVisible()
            expect(calls[0].locale).toBe(locale)
        })
    }
})

test.describe('generation errors', () => {
    const cases = [
        { name: '401 asks to sign in', status: 401, body: { error: 'auth_required' }, key: 'tool_page_layout.please_sign_in_to_use_this' },
        { name: 'guest limit', status: 429, body: { error: 'guest_limit_reached' }, key: 'tool_page_layout.you_have_reached_the_2_free' },
        { name: 'rate limit / no credits', status: 429, body: { error: 'rate_limit' }, key: 'tool_page_layout.no_credits_left_upgrade_your_plan' },
    ]
    for (const c of cases) {
        test(c.name, async ({ page }) => {
            await mockGenerate(page, { status: c.status, body: c.body })
            const tool = new ToolPage(page, 'en', 'hook-generator')
            await tool.goto()
            await tool.fillPrimaryField('cooking')
            await tool.generate()
            await expect(tool.alert).toContainText(t('en', c.key))
            await expect(tool.resultsHeading()).toHaveCount(0)
        })
    }
})

test('API rejects malformed requests', async ({ request }) => {
    const bad = (data: unknown) => request.post('/api/tools/generate', { data })
    expect((await bad({ toolSlug: 'hook-generator' })).status()).toBe(400)
    expect((await bad({ toolSlug: 'hook-generator', input: { topic: 'x' }, locale: 'xx' })).status()).toBe(400)
    expect((await bad({ toolSlug: 'Bad Slug!', input: { topic: 'x' } })).status()).toBe(400)
    expect((await bad({ toolSlug: 'hook-generator', input: { topic: 'x'.repeat(2001) } })).status()).toBe(400)
})

test('expensive tools require auth', async ({ request }) => {
    const res = await request.post('/api/tools/generate', {
        data: { toolSlug: 'script-generator', input: { topic: 'x' }, locale: 'en' },
    })
    expect(res.status()).toBe(401)
    expect((await res.json()).error).toBe('auth_required')
})
