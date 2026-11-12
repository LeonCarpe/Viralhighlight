import { appendFileSync, readdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { generateContent } from '@/lib/ai/generate'

// Opt-in: LIVE_AI=1 npx vitest run tests/tools/live-ai.test.ts  (calls the real AI provider, costs credits)
const LIVE = process.env.LIVE_AI === '1'
const ONLY = process.env.LIVE_AI_ONLY?.split(',').filter(Boolean)
const LOCALE = process.env.LIVE_AI_LOCALE ?? 'en'
const REPORT = process.env.LIVE_AI_REPORT ?? '/tmp/live-ai-report.jsonl'
const TOOLS_DIR = path.resolve(__dirname, '../../app/[locale]/tools')
const slugs = readdirSync(TOOLS_DIR, { withFileTypes: true })
    .filter(d => d.isDirectory() && !d.name.startsWith('['))
    .map(d => d.name)
    .sort()
    .filter(s => !ONLY || ONLY.includes(s))

const INPUT = {
    topic: 'morning routines for busy founders',
    niche: 'fitness',
    platform: 'tiktok',
    tone: 'engaging',
    target: 'beginners',
    keyword: 'morning routine',
    description: 'A short video about building a morning routine that sticks',
    username: 'creator_demo',
    text: 'I tested five morning routines for 30 days and one of them changed everything.',
    video_url: 'https://www.tiktok.com/@creator_demo/video/7300000000000000000',
    video_title: 'My 30 day morning routine',
    video_author: 'creator_demo',
}

if (LIVE) writeFileSync(REPORT, '')

describe.skipIf(!LIVE)('live AI generation', () => {
    it.each(slugs)(
        '%s generates parseable output',
        async slug => {
            const started = Date.now()
            const result = await generateContent({ toolSlug: slug, input: INPUT, locale: LOCALE, userPlan: 'free' })
            const row = {
                slug,
                ok: !result.error && result.items.length > 0,
                items: result.items.length,
                error: result.error ?? null,
                ms: Date.now() - started,
                sample: String(result.items[0] ?? '').slice(0, 160),
            }
            appendFileSync(REPORT, JSON.stringify(row) + '\n')
            expect(result.error, `${slug}: ${result.error}`).toBeUndefined()
            expect(result.items.length, `${slug}: no items`).toBeGreaterThan(0)
        },
        120_000
    )
})
