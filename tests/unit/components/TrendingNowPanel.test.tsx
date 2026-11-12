import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('next-intl/server', () => ({
    getTranslations: async () => (key: string, values?: Record<string, string>) => (values ? `${key}:${Object.values(values).join(',')}` : key),
}))

async function render() {
    const { default: Panel } = await import('@/components/trend-engine/TrendingNowPanel')
    return renderToStaticMarkup(await Panel({ locale: 'en' }))
}

beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-13T10:00:00Z'))
})
afterEach(() => vi.useRealTimers())

describe('TrendingNowPanel', () => {
    it('lists TikTok and Instagram trends with audio, stage and source links', async () => {
        const html = await render()
        expect(html).toContain('now_title')
        expect(html).toContain('TikTok')
        expect(html).toContain('Instagram')
        expect(html).toContain('Housewife')
        expect(html).toContain('now_stage_')
        expect(html).toMatch(/href="https:\/\/[^"]+" target="_blank" rel="noopener noreferrer"/)
    })

    it('renders nothing once the curated data is stale', async () => {
        vi.setSystemTime(new Date('2027-01-20T10:00:00Z'))
        expect(await render()).toBe('')
    })
})
