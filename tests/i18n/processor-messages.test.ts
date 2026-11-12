import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { LOCALES, LOCALE_ENGLISH_NAMES, type Locale } from '@/lib/i18n/locales'
import { installConsoleGuard } from './helpers/console'
import { summarize } from './helpers/messages'

installConsoleGuard()

interface Processor {
    buildPrompt?: (input: Record<string, unknown>, locale: string, context: string) => unknown
    parseOutput?: (raw: string) => unknown
    default?: Processor
}

// Vite glob: every tool's processor.js, keyed by path
const modules = import.meta.glob<Processor>('../../app/\\[locale\\]/tools/*/processor.js', { eager: true })
const processors = Object.entries(modules).map(([file, mod]) => ({
    slug: path.basename(path.dirname(file)),
    buildPrompt: mod.buildPrompt ?? mod.default?.buildPrompt,
    parseOutput: mod.parseOutput ?? mod.default?.parseOutput,
}))

const INPUT = Object.freeze({
    topic: 'fitness',
    niche: 'fitness',
    platform: 'instagram',
    tone: 'casual',
    target: 'beginners',
    video_url: 'https://www.tiktok.com/@a/video/1',
    video_title: 'Leg day',
    video_author: 'a',
})
const build = (p: (typeof processors)[number], locale: string): unknown => p.buildPrompt?.({ ...INPUT }, locale, '')

// Every other language's English name, to catch a prompt that asks for the wrong one
const otherLanguages = (locale: Locale): string[] =>
    LOCALES.filter(l => l !== locale)
        .map(l => LOCALE_ENGLISH_NAMES[l])
        .filter(name => !LOCALE_ENGLISH_NAMES[locale].includes(name))

describe('processor inventory', () => {
    it('discovers the tool processors', () => {
        expect(processors.length).toBeGreaterThan(150)
    })

    it('every processor exports buildPrompt and parseOutput', () => {
        const broken = processors.filter(
            p => typeof p.buildPrompt !== 'function' || typeof p.parseOutput !== 'function'
        )
        expect(summarize(broken.map(p => p.slug))).toEqual({ count: 0, sample: [] })
    })

    // generate.ts treats a falsy prompt as "generation_failed", so such a tool can never produce output in any language
    it('every processor returns a non-empty prompt (stubs like `return ;` make the tool fail for every locale)', () => {
        const empty = processors.filter(p => {
            const prompt = build(p, 'en')
            return typeof prompt !== 'string' || prompt.trim().length === 0
        })
        expect(
            summarize(
                empty.map(p => p.slug),
                12
            )
        ).toEqual({ count: 0, sample: [] })
    })
})

describe('buildPrompt language', () => {
    const working = processors.filter(p => typeof build(p, 'en') === 'string' && String(build(p, 'en')).length > 0)

    it.each(LOCALES)('instructs the model to answer in the English name of %s', locale => {
        const wrong = working.filter(p => !String(build(p, locale)).includes(LOCALE_ENGLISH_NAMES[locale]))
        expect(summarize(wrong.map(p => p.slug))).toEqual({ count: 0, sample: [] })
    })

    it.each(LOCALES)('does not ask for another language when locale is %s', locale => {
        const wrong = working.filter(p => {
            const prompt = String(build(p, locale))
            return otherLanguages(locale).some(name =>
                new RegExp(`(?<!always )(?:in|into|language:?)\\s+${name}\\b`, 'i').test(prompt)
            )
        })
        expect(summarize(wrong.map(p => p.slug))).toEqual({ count: 0, sample: [] })
    })

    it('prompts differ between locales (the language directive is not hard-coded)', () => {
        const identical = working.filter(p => build(p, 'en') === build(p, 'zh') || build(p, 'es') === build(p, 'ru'))
        expect(summarize(identical.map(p => p.slug))).toEqual({ count: 0, sample: [] })
    })

    it('falls back to English for an unknown or missing locale rather than "undefined"', () => {
        const bad = working.filter(p =>
            [undefined, 'xx', ''].some(l => /undefined|null/.test(String(build(p, l as string))))
        )
        expect(summarize(bad.map(p => p.slug))).toEqual({ count: 0, sample: [] })
    })

    it('does not mutate the caller input', () => {
        for (const p of working) {
            const input = { ...INPUT }
            p.buildPrompt!(input, 'fr', '')
            expect(input, p.slug).toEqual(INPUT)
        }
    })

    it('embeds non-Latin user input verbatim (no escaping or mojibake)', () => {
        const topic = '健身 фитнес योग 🔥'
        const lost = working.filter(p => {
            const prompt = String(p.buildPrompt!({ ...INPUT, topic, niche: topic }, 'zh', ''))
            return !prompt.includes('健身') || prompt.includes('�')
        })
        expect(summarize(lost.map(p => p.slug))).toEqual({ count: 0, sample: [] })
    })
})

describe('parseOutput for every locale', () => {
    const SAMPLES: Record<Locale, { raw: string; needles: string[] }> = {
        en: {
            raw: '1. You will not believe this\n2. Stop scrolling now',
            needles: ['You will not believe this', 'Stop scrolling now'],
        },
        es: {
            raw: '1. No vas a creer esto: ¿qué pasó?\n2. Deja de hacer scroll ya',
            needles: ['¿qué pasó?', 'Deja de hacer scroll'],
        },
        it: {
            raw: '1. Non crederai a questo: è già così\n2. Smetti di scorrere',
            needles: ['è già così', 'Smetti di scorrere'],
        },
        pt: { raw: '1. Você não vai acreditar: ação!\n2. Pare de rolar agora', needles: ['ação!', 'Pare de rolar'] },
        fr: {
            raw: '1. Tu ne vas pas y croire : été\n2. Arrête de défiler maintenant',
            needles: ['été', 'Arrête de défiler'],
        },
        de: {
            raw: '1. Das glaubst du nicht: Größe\n2. Hör auf zu scrollen',
            needles: ['Größe', 'Hör auf zu scrollen'],
        },
        zh: {
            raw: '1. 你绝对不会相信这个\n2. 别再滑动了，看这里',
            needles: ['你绝对不会相信这个', '别再滑动了，看这里'],
        },
        hi: {
            raw: '1. आप इस पर विश्वास नहीं करेंगे\n2. स्क्रॉल करना बंद करें',
            needles: ['आप इस पर विश्वास नहीं करेंगे', 'स्क्रॉल करना बंद करें'],
        },
        ru: {
            raw: '1. Вы не поверите в это\n2. Хватит листать ленту',
            needles: ['Вы не поверите в это', 'Хватит листать ленту'],
        },
    }
    // Only processors that parse a plain numbered list; JSON/tag-based ones (analyzers, predictors) need their own fixtures
    const isEmpty = (v: unknown): boolean => v == null || v === '' || (Array.isArray(v) && v.length === 0)
    const working = processors.filter(
        p => typeof p.parseOutput === 'function' && !isEmpty(p.parseOutput(SAMPLES.en.raw))
    )

    it.each(LOCALES)('keeps %s text intact', locale => {
        const { raw, needles } = SAMPLES[locale]
        const lossy = working.filter(p => {
            const serialised = JSON.stringify(p.parseOutput!(raw))
            return needles.some(needle => !serialised.includes(JSON.stringify(needle).slice(1, -1)))
        })
        expect(summarize(lossy.map(p => p.slug))).toEqual({ count: 0, sample: [] })
    })

    it('returns something (not a throw) for empty and whitespace output', () => {
        const throwing = working.filter(p => {
            try {
                p.parseOutput!('')
                p.parseOutput!('   \n  ')
                return false
            } catch {
                return true
            }
        })
        expect(summarize(throwing.map(p => p.slug))).toEqual({ count: 0, sample: [] })
    })

    it('does not number, bullet or emoji-strip away real content in any script', () => {
        // Longer than the 30-char minimum several processors apply to a block
        const emojiLine = '🔥 Mantén la constancia en cada publicación diaria 💪'
        const lossy = working.filter(
            p => !JSON.stringify(p.parseOutput!(`1. ${emojiLine}`)).includes('Mantén la constancia')
        )
        expect(summarize(lossy.map(p => p.slug))).toEqual({ count: 0, sample: [] })
    })
})
