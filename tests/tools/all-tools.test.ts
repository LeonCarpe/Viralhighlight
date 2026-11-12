import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { LOCALES, LOCALE_ENGLISH_NAMES } from '@/lib/i18n/locales'
import { getAllTools } from '@/lib/tools/registry'
import { getCreditCost } from '@/lib/credits/config'

const TOOLS_DIR = path.resolve(__dirname, '../../app/[locale]/tools')
const slugs = readdirSync(TOOLS_DIR, { withFileTypes: true })
    .filter(d => d.isDirectory() && !d.name.startsWith('['))
    .map(d => d.name)
    .sort()

const SAMPLE_INPUT = {
    topic: 'morning routines for busy founders',
    niche: 'fitness',
    platform: 'tiktok',
    tone: 'engaging',
    target: 'beginners',
    keyword: 'morning routine',
    description: 'A short video about building a morning routine that sticks',
    username: 'creator_demo',
    text: 'I tested five morning routines for 30 days and one of them changed everything.',
    goal: 'grow followers',
    video_url: 'https://www.tiktok.com/@creator_demo/video/7300000000000000000',
    video_title: 'My 30 day morning routine',
    video_author: 'creator_demo',
}

const longLine = (i: number) =>
    `Idea ${i}: I tried a 30 day morning routine challenge and tracked every result, here is exactly what changed in week ${i}`
const OUTPUT_VARIANTS: Record<string, string> = {
    numbered: Array.from({ length: 10 }, (_, i) => `${i + 1}. ${longLine(i + 1)}`).join('\n'),
    dashes: Array.from({ length: 7 }, (_, i) => `Day ${i + 1}: ${longLine(i + 1)} with a clear daily deliverable`).join('\n---\n'),
    bullets: Array.from({ length: 10 }, (_, i) => `- ${longLine(i + 1)}`).join('\n'),
    hashtags: Array.from({ length: 12 }, (_, i) => `#morningroutine${i} | ${i + 1}M posts | broad reach for the niche`).join('\n'),
    usernames: Array.from({ length: 12 }, (_, i) => `@morning_founder_${i}`).join('\n'),
    schedule: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
        .map(d => `${d} | 18:00 | peak audience activity after work`)
        .join('\n'),
    tagged: ['SCORE', 'ANALYSIS', 'SUGGESTION', 'HOOK', 'STRUCTURE', 'DURATION', 'TIP', 'PROFILE', 'GAPS', 'TRENDS']
        .map(tag => `[${tag}]\nA detailed, specific and useful answer for ${tag} with concrete numbers and steps.\n[/${tag}]`)
        .join('\n'),
    paragraphs: Array.from({ length: 6 }, (_, i) => `${longLine(i + 1)} and the outcome surprised everyone watching`).join('\n\n'),
}

const nonEmpty = (v: unknown): boolean => v != null && v !== '' && (!Array.isArray(v) || v.length > 0)

async function loadProcessor(slug: string) {
    const mod = await import(`../../app/[locale]/tools/${slug}/processor.js`)
    return {
        buildPrompt: mod.buildPrompt ?? mod.default?.buildPrompt,
        parseOutput: mod.parseOutput ?? mod.default?.parseOutput,
    }
}

describe('tool inventory', () => {
    it('finds the tool folders', () => expect(slugs.length).toBeGreaterThan(150))

    it.each(slugs)('%s has page and processor files', slug => {
        const dir = path.join(TOOLS_DIR, slug)
        expect(existsSync(path.join(dir, 'page.tsx')), 'page.tsx').toBe(true)
        expect(existsSync(path.join(dir, 'processor.js')), 'processor.js').toBe(true)
        const configPath = path.join(dir, 'config.json')
        if (existsSync(configPath)) expect(JSON.parse(readFileSync(configPath, 'utf8')).slug).toBe(slug)
    })

    it('every tool folder is registered', async () => {
        const all = await getAllTools()
        expect(slugs.filter(s => !all[s])).toEqual([])
    })

    it('every registered tool has a folder', async () => {
        const all = await getAllTools()
        expect(Object.keys(all).filter(s => !slugs.includes(s))).toEqual([])
    })

    it('every tool has a positive credit cost', () => {
        expect(slugs.filter(s => !(getCreditCost(s) > 0))).toEqual([])
    })
})

describe.each(slugs)('tool %s', slug => {
    it('exports buildPrompt and parseOutput', async () => {
        const p = await loadProcessor(slug)
        expect(typeof p.buildPrompt).toBe('function')
        expect(typeof p.parseOutput).toBe('function')
    })

    it('builds a prompt for every locale', async () => {
        const { buildPrompt } = await loadProcessor(slug)
        for (const locale of LOCALES) {
            const prompt = buildPrompt(SAMPLE_INPUT, locale)
            expect(typeof prompt, locale).toBe('string')
            expect(prompt.length, locale).toBeGreaterThan(150)
            expect(prompt, `${locale} leaks undefined`).not.toMatch(/\bundefined\b|\[object Object\]|NaN/)
            if (locale !== 'en') expect(prompt, locale).toContain(LOCALE_ENGLISH_NAMES[locale])
        }
    })

    it('tolerates a nearly empty input without throwing', async () => {
        const { buildPrompt } = await loadProcessor(slug)
        expect(() => buildPrompt({ topic: 'x' }, 'en')).not.toThrow()
    })

    it('parses simulated AI output and survives empty output', async () => {
        const { parseOutput } = await loadProcessor(slug)
        const results = Object.entries(OUTPUT_VARIANTS).map(([name, raw]) => [name, parseOutput(raw)] as const)
        expect(
            results.some(([, v]) => nonEmpty(v)),
            `no variant produced items: ${results.map(([n, v]) => `${n}=${JSON.stringify(v)?.slice(0, 40)}`).join(' ')}`
        ).toBe(true)
        expect(() => parseOutput('')).not.toThrow()
        expect(() => parseOutput('   \n  ')).not.toThrow()
    })
})
