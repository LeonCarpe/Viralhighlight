import { describe, test, expect } from 'vitest'
import * as hook from '../../../../app/[locale]/tools/hook-generator/processor.js'
import * as hashtag from '../../../../app/[locale]/tools/hashtag-generator/processor.js'
import * as title from '../../../../app/[locale]/tools/title-generator/processor.js'
import { LOCALE_ENGLISH_NAMES } from '@/lib/i18n/locales'

interface Processor {
    buildPrompt: (input: Record<string, unknown>, locale?: string, context?: string) => string
    parseOutput: (output: string) => string[]
    default: { buildPrompt: unknown; parseOutput: unknown }
}

const processors: Array<[string, Processor, string]> = [
    ['hook-generator', hook as unknown as Processor, 'TIKTOK'],
    ['hashtag-generator', hashtag as unknown as Processor, 'INSTAGRAM'],
    ['title-generator', title as unknown as Processor, 'YOUTUBE'],
]

describe.each(processors)('%s buildPrompt', (_slug, p, defaultPlatform) => {
    test('embeds the topic', () => {
        expect(p.buildPrompt({ topic: 'sourdough baking' }, 'en')).toContain('Topic: "sourdough baking"')
    })

    test('falls back to niche when topic is missing', () => {
        const out = p.buildPrompt({ niche: 'fitness' }, 'en')
        expect(out).toContain('Topic: "fitness"')
        expect(out).toContain('Niche: fitness')
    })

    test('uses "general" niche when neither is supplied', () => {
        expect(p.buildPrompt({}, 'en')).toContain('Niche: general')
    })

    test('defaults the platform when none is given', () => {
        expect(p.buildPrompt({ topic: 't' }, 'en')).toContain(`Platform: ${defaultPlatform}`)
    })

    test('uppercases an explicit platform', () => {
        expect(p.buildPrompt({ topic: 't', platform: 'youtube' }, 'en')).toContain('Platform: YOUTUBE')
    })

    test('unknown platform does not throw and still produces strategy text', () => {
        const out = p.buildPrompt({ topic: 't', platform: 'myspace' }, 'en')
        expect(out).toContain('Platform: MYSPACE')
        expect(out).not.toContain('undefined')
    })

    test.each(['es', 'de', 'zh'])('writes in the %s locale language', locale => {
        const name = (LOCALE_ENGLISH_NAMES as Record<string, string>)[locale]
        expect(name).toBeTruthy()
        expect(p.buildPrompt({ topic: 't' }, locale)).toContain(`Write everything in ${name}.`)
    })

    test('unsupported locale falls back to English', () => {
        expect(p.buildPrompt({ topic: 't' }, 'xx')).toContain('Write everything in English.')
    })

    test('includes viral context only when provided', () => {
        expect(p.buildPrompt({ topic: 't' }, 'en', 'REF-DATA-123')).toContain('REF-DATA-123')
        expect(p.buildPrompt({ topic: 't' }, 'en')).not.toContain('REF-DATA-123')
        expect(p.buildPrompt({ topic: 't' }, 'en', '')).not.toContain('REF-DATA-123')
    })

    test('does not mutate the input object', () => {
        const input = Object.freeze({ topic: 't', platform: 'tiktok' })
        expect(() => p.buildPrompt(input, 'en')).not.toThrow()
        expect(input).toEqual({ topic: 't', platform: 'tiktok' })
    })

    test('throws a TypeError when input is missing', () => {
        expect(() => (p.buildPrompt as (...a: unknown[]) => string)(undefined, 'en')).toThrow(TypeError)
    })

    test('keeps special characters and emoji intact', () => {
        const topic = `Ñandú "quotes" 'single' \`tick\` \${x} 🚀; --`
        expect(p.buildPrompt({ topic }, 'en')).toContain(topic)
    })

    test('exposes both named and default exports', () => {
        expect(p.default.buildPrompt).toBe(p.buildPrompt)
        expect(p.default.parseOutput).toBe(p.parseOutput)
    })
})

describe('hook-generator buildPrompt specifics', () => {
    test('applies the chosen tone and target audience', () => {
        const out = hook.buildPrompt({ topic: 't', tone: 'bold', target: 'founders' }, 'en')
        expect(out).toContain('Tone: bold')
        expect(out).toContain('Target Audience: founders')
    })

    test('uses default tone and audience', () => {
        const out = hook.buildPrompt({ topic: 't' }, 'en')
        expect(out).toContain('Tone: engaging')
        expect(out).toContain('Target Audience: general audience')
    })

    test('requests exactly 15 hooks', () => {
        expect(hook.buildPrompt({ topic: 't' }, 'en')).toContain('Generate exactly 15 hooks')
    })
})

describe('title-generator buildPrompt specifics', () => {
    test('applies style and requests exactly 10 titles', () => {
        const out = title.buildPrompt({ topic: 't', tone: 'curious' }, 'en')
        expect(out).toContain('Style: curious')
        expect(out).toContain('Generate exactly 10 titles')
    })
})

describe('hashtag-generator buildPrompt specifics', () => {
    test('demands the #tag|tier line format', () => {
        expect(hashtag.buildPrompt({ topic: 't' }, 'en')).toContain('#hashtag|tier')
    })
})

describe('hook-generator parseOutput', () => {
    test('returns one cleaned hook per line', () => {
        const raw = 'Nobody in fitness tells you this truth\nI gained 23,000 followers in 31 days flat'
        expect(hook.parseOutput(raw)).toEqual([
            'Nobody in fitness tells you this truth',
            'I gained 23,000 followers in 31 days flat',
        ])
    })

    test.each([
        ['bullet dash', '- Stop scrolling before your next workout'],
        ['bullet dot', '• Stop scrolling before your next workout'],
        ['asterisk', '* Stop scrolling before your next workout'],
        ['arrow', '→ Stop scrolling before your next workout'],
    ])('strips %s prefix', (_n, line) => {
        expect(hook.parseOutput(line)).toEqual(['Stop scrolling before your next workout'])
    })

    test.each(['1. ', '2) ', '10. ', '15) '])('strips numbered prefix "%s"', prefix => {
        expect(hook.parseOutput(`${prefix}Stop scrolling before your next workout`)).toEqual([
            'Stop scrolling before your next workout',
        ])
    })

    test('drops short lines, blank lines and framework labels', () => {
        const raw = [
            '',
            '   ',
            'short',
            'Framework 1: label line here',
            'Example: something long enough',
            'Real hook that is long enough',
        ].join('\n')
        expect(hook.parseOutput(raw)).toEqual(['Real hook that is long enough'])
    })

    test('caps output at 15 hooks', () => {
        const raw = Array.from({ length: 30 }, (_, i) => `Large hook line number ${i}`).join('\n')
        expect(hook.parseOutput(raw)).toHaveLength(15)
    })

    test('returns empty array for empty or whitespace input', () => {
        expect(hook.parseOutput('')).toEqual([])
        expect(hook.parseOutput('  \n \n')).toEqual([])
    })

    test('handles CRLF line endings', () => {
        expect(hook.parseOutput('First hook that is long\r\nSecond hook that is long')).toEqual([
            'First hook that is long',
            'Second hook that is long',
        ])
    })

    test('preserves unicode and emoji', () => {
        expect(hook.parseOutput('¿Sabías esto sobre tu rutina? 🔥')).toEqual(['¿Sabías esto sobre tu rutina? 🔥'])
    })

    test('throws on non-string input', () => {
        expect(() => (hook.parseOutput as (x: unknown) => unknown)(null)).toThrow(TypeError)
    })

    test('handles very large output quickly', () => {
        const raw = Array.from({ length: 20000 }, (_, i) => `Large hook line number ${i}`).join('\n')
        const start = performance.now()
        expect(hook.parseOutput(raw)).toHaveLength(15)
        expect(performance.now() - start).toBeLessThan(500)
    })
})

describe('hashtag-generator parseOutput', () => {
    test('keeps only "#tag|tier" lines', () => {
        const raw = [
            'Here are your hashtags:',
            '#fitness|mega',
            '  #gymlife|large  ',
            'no pipe #here',
            '#nopipe',
            '#cardio|niche',
        ].join('\n')
        expect(hashtag.parseOutput(raw)).toEqual(['#fitness|mega', '#gymlife|large', '#cardio|niche'])
    })

    test('returns empty array when nothing matches', () => {
        expect(hashtag.parseOutput('')).toEqual([])
        expect(hashtag.parseOutput('just prose')).toEqual([])
    })

    test('does not cap the number of hashtags', () => {
        const raw = Array.from({ length: 40 }, (_, i) => `#tag${i}|medium`).join('\n')
        expect(hashtag.parseOutput(raw)).toHaveLength(40)
    })

    test('keeps unicode hashtags', () => {
        expect(hashtag.parseOutput('#café|niche')).toEqual(['#café|niche'])
    })
})

describe('title-generator parseOutput', () => {
    test('returns cleaned titles', () => {
        const raw = 'I spent $847 on ads and here is what happened\nWhy drinking water is hurting your skin'
        expect(title.parseOutput(raw)).toEqual([
            'I spent $847 on ads and here is what happened',
            'Why drinking water is hurting your skin',
        ])
    })

    test.each(['1. ', '2) ', '- ', '• '])('strips list prefix "%s"', prefix => {
        expect(title.parseOutput(`${prefix}Why drinking water is hurting your skin`)).toEqual([
            'Why drinking water is hurting your skin',
        ])
    })

    test('drops short lines and formula labels', () => {
        const raw = [
            'too short',
            'SPECIFIC RESULT: this is a long label line',
            'Formula one is described right here',
            'A perfectly good title line here',
        ].join('\n')
        expect(title.parseOutput(raw)).toEqual(['A perfectly good title line here'])
    })

    test('caps output at 10 titles', () => {
        const raw = Array.from({ length: 25 }, (_, i) => `A reasonably long title number ${i}`).join('\n')
        expect(title.parseOutput(raw)).toHaveLength(10)
    })

    test('returns empty array for empty input', () => {
        expect(title.parseOutput('')).toEqual([])
    })
})
