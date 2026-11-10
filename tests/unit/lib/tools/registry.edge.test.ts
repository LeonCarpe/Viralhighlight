import { describe, test, expect, vi } from 'vitest'

async function load() {
    vi.resetModules()
    return import('@/lib/tools/registry')
}

describe('bug hunt: processors for every registered tool', () => {
    test('every core tool resolves to a processor with callable buildPrompt', async () => {
        const { coreToolRegistry, getToolProcessor } = await load()
        vi.spyOn(console, 'error').mockImplementation(() => {})
        const broken: string[] = []
        for (const slug of Object.keys(coreToolRegistry)) {
            const p = await getToolProcessor(slug)
            if (!p || typeof p.buildPrompt !== 'function') broken.push(slug)
        }
        expect(broken).toEqual([])
    })

    test('every SEO tool resolves to a processor with callable buildPrompt', async () => {
        const { getAllTools, coreToolRegistry, getToolProcessor } = await load()
        vi.spyOn(console, 'error').mockImplementation(() => {})
        const all = await getAllTools()
        const seoSlugs = Object.keys(all).filter((s) => !(s in coreToolRegistry))
        const broken: string[] = []
        for (const slug of seoSlugs) {
            const p = await getToolProcessor(slug)
            if (!p || typeof p.buildPrompt !== 'function') broken.push(slug)
        }
        expect(broken).toEqual([])
    }, 60_000)

    test('every tool that exposes parseOutput exposes a function', async () => {
        const { coreToolRegistry, getToolProcessor } = await load()
        for (const slug of Object.keys(coreToolRegistry)) {
            const p = await getToolProcessor(slug)
            if (p?.parseOutput !== undefined) expect(typeof p.parseOutput, slug).toBe('function')
        }
    })
})

describe('bug hunt: missing processor behavior', () => {
    test('returns null (does not throw) for unknown, empty and hostile slugs', async () => {
        const { getToolProcessor } = await load()
        vi.spyOn(console, 'error').mockImplementation(() => {})
        for (const slug of ['', 'nope', '../../../etc/passwd', 'a/b', 'hook-generator/../x', '__proto__', 'constructor']) {
            await expect(getToolProcessor(slug), slug).resolves.toBeNull()
        }
    })


})

describe('bug hunt: registry consistency', () => {
    test('every priced tool slug exists in the registry (no orphaned credit costs)', async () => {
        const { getAllTools } = await load()
        const { TOOL_CREDIT_COST } = await import('@/lib/credits/config')
        const all = await getAllTools()
        const orphans = Object.keys(TOOL_CREDIT_COST).filter((slug) => !(slug in all))
        expect(orphans).toEqual([])
    })


    test('getAllTools fallback returns a copy, not the live core registry', async () => {
        vi.resetModules()
        vi.spyOn(console, 'error').mockImplementation(() => {})
        vi.doMock('@/lib/tools/seo_registry', () => {
            throw new Error('boom')
        })
        const { getAllTools, coreToolRegistry } = await import('@/lib/tools/registry')
        const all = await getAllTools()
        expect(all).not.toBe(coreToolRegistry)
        vi.doUnmock('@/lib/tools/seo_registry')
    })
})
