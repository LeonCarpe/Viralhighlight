import type { Page, Request } from '@playwright/test'

export interface GenerateCall {
    toolSlug: string
    locale: string
    input: Record<string, string>
}

export const FAKE_ITEMS = ['E2E result alpha', 'E2E result beta', 'E2E result gamma']

// Stubs the AI endpoint: no credits, no model cost, deterministic output.
export async function mockGenerate(
    page: Page,
    reply: { status?: number; body?: unknown } = {}
): Promise<{ calls: GenerateCall[] }> {
    const calls: GenerateCall[] = []
    await page.route('**/api/tools/generate', async route => {
        calls.push((route.request() as Request).postDataJSON() as GenerateCall)
        await route.fulfill({
            status: reply.status ?? 200,
            contentType: 'application/json',
            body: JSON.stringify(reply.body ?? { items: FAKE_ITEMS, remaining: 40 }),
        })
    })
    return { calls }
}
