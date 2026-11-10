import { describe, test, expect, vi, beforeEach } from 'vitest'

async function loadRegistry() {
    vi.resetModules()
    return import('@/lib/tools/registry')
}

const VALID_CATEGORIES = ['tiktok', 'instagram', 'youtube', 'general', 'ideation', 'writing', 'analytics']

describe('coreToolRegistry', () => {
    test('contains the 20 core tools with keys matching slugs', async () => {
        const { coreToolRegistry } = await loadRegistry()
        const entries = Object.entries(coreToolRegistry)
        expect(entries).toHaveLength(20)
        for (const [key, tool] of entries) expect(tool.slug).toBe(key)
    })

    test('every tool has valid category, i18n keys derived from slug, icon and color', async () => {
        const { coreToolRegistry } = await loadRegistry()
        for (const tool of Object.values(coreToolRegistry)) {
            const id = tool.slug.replace(/-/g, '_')
            expect(VALID_CATEGORIES, tool.slug).toContain(tool.category)
            expect(tool.nameKey).toBe(`tools.${id}.name`)
            expect(tool.descriptionKey).toBe(`tools.${id}.description`)
            expect(tool.icon).toBeTruthy()
            expect(tool.color).toBeTruthy()
            expect(typeof tool.isPremium).toBe('boolean')
        }
    })

    test('slugs are unique', async () => {
        const { toolList } = await loadRegistry()
        const slugs = toolList.map((t) => t.slug)
        expect(new Set(slugs).size).toBe(slugs.length)
    })

    test('toolList mirrors the registry and toolRegistry aliases it', async () => {
        const { toolList, toolRegistry, coreToolRegistry } = await loadRegistry()
        expect(toolRegistry).toBe(coreToolRegistry)
        expect(toolList).toEqual(Object.values(coreToolRegistry))
    })

    test('script-generator raises maxTokens; others use default', async () => {
        const { coreToolRegistry } = await loadRegistry()
        expect(coreToolRegistry['script-generator'].maxTokens).toBe(2000)
        expect(coreToolRegistry['hook-generator'].maxTokens).toBeUndefined()
    })
})

describe('getToolProcessor', () => {
    beforeEach(() => {
        vi.restoreAllMocks()
    })

    test('loads buildPrompt and parseOutput from the tool processor', async () => {
        const { getToolProcessor } = await loadRegistry()
        const processor = await getToolProcessor('hook-generator')
        expect(processor).not.toBeNull()
        expect(typeof processor!.buildPrompt).toBe('function')
        expect(typeof processor!.parseOutput).toBe('function')
    })

    test('returns the cached instance on repeated calls', async () => {
        const { getToolProcessor } = await loadRegistry()
        const a = await getToolProcessor('hashtag-generator')
        const b = await getToolProcessor('hashtag-generator')
        expect(b).toBe(a)
    })

    test('returns null and logs when the processor does not exist', async () => {
        const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
        const { getToolProcessor } = await loadRegistry()

        expect(await getToolProcessor('no-such-tool')).toBeNull()
        expect(errorSpy).toHaveBeenCalledTimes(1)
    })

    test('caches failures so the import is not retried', async () => {
        const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
        const { getToolProcessor } = await loadRegistry()

        await getToolProcessor('no-such-tool')
        expect(await getToolProcessor('no-such-tool')).toBeNull()
        expect(errorSpy).toHaveBeenCalledTimes(1)
    })

    test('rejects path-traversal slugs', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        const { getToolProcessor } = await loadRegistry()
        expect(await getToolProcessor('../../../../package.json?')).toBeNull()
    })
})

describe('getAllTools', () => {
    test('merges SEO tools over the core registry', async () => {
        vi.resetModules()
        vi.doMock('@/lib/tools/seo_registry', () => ({
            seoToolRegistry: {
                'seo-tool': { slug: 'seo-tool', nameKey: 'n', descriptionKey: 'd', category: 'writing', isPremium: false, icon: 'i', color: 'c' },
            },
        }))
        const { getAllTools, coreToolRegistry } = await import('@/lib/tools/registry')

        const all = await getAllTools()

        expect(all['seo-tool']).toBeDefined()
        expect(all['hook-generator']).toBe(coreToolRegistry['hook-generator'])
        expect(Object.keys(all)).toHaveLength(Object.keys(coreToolRegistry).length + 1)
        vi.doUnmock('@/lib/tools/seo_registry')
    })

    test('returns a new object so callers cannot mutate the core registry', async () => {
        vi.resetModules()
        vi.doMock('@/lib/tools/seo_registry', () => ({ seoToolRegistry: {} }))
        const { getAllTools, coreToolRegistry } = await import('@/lib/tools/registry')

        const all = await getAllTools()
        all['injected'] = coreToolRegistry['hook-generator']

        expect(coreToolRegistry['injected']).toBeUndefined()
        vi.doUnmock('@/lib/tools/seo_registry')
    })

    test('falls back to core tools when the SEO registry fails to load', async () => {
        vi.resetModules()
        const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
        vi.doMock('@/lib/tools/seo_registry', () => {
            throw new Error('seo broken')
        })
        const { getAllTools, coreToolRegistry } = await import('@/lib/tools/registry')

        const all = await getAllTools()

        expect(all).toEqual(coreToolRegistry)
        expect(errorSpy).toHaveBeenCalled()
        vi.doUnmock('@/lib/tools/seo_registry')
    })
})
