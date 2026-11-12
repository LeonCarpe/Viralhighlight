import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const groqCreate = vi.fn()
const hfChat = vi.fn()

vi.mock('openai', () => ({
    default: class {
        chat = { completions: { create: groqCreate } }
    },
}))
vi.mock('@huggingface/inference', () => ({
    InferenceClient: class {
        chatCompletion = hfChat
    },
}))

const HOOKS = Array.from({ length: 12 }, (_, i) => `${i + 1}. I tracked every morning habit for 30 days and habit ${i + 1} surprised me most`).join('\n')
const reply = (content: string) => ({ choices: [{ message: { content }, finish_reason: 'stop' }] })

async function run() {
    const { generateContent } = await import('@/lib/ai/generate')
    return generateContent({ toolSlug: 'hook-generator', input: { topic: 'morning routines', niche: 'fitness', platform: 'tiktok' }, locale: 'en' })
}

beforeEach(() => {
    vi.resetModules()
    groqCreate.mockReset()
    hfChat.mockReset()
    vi.stubEnv('GROQ_API_KEY', 'test-groq')
    vi.useFakeTimers({ shouldAdvanceTime: true })
})
afterEach(() => {
    vi.unstubAllEnvs()
    vi.useRealTimers()
})

describe('generateContent provider fallback', () => {
    it('moves to the next Groq model when one hits its limit', async () => {
        groqCreate.mockRejectedValueOnce(new Error('429 daily token limit')).mockRejectedValueOnce(new Error('429')).mockResolvedValueOnce(reply(HOOKS))
        const result = await run()
        expect(result.error).toBeUndefined()
        expect(result.items.length).toBeGreaterThan(0)
        const models = groqCreate.mock.calls.map(([args]) => args.model)
        expect(models).toEqual(['openai/gpt-oss-20b', 'openai/gpt-oss-120b', 'qwen/qwen3.8-27b'])
        expect(groqCreate.mock.calls[0][0].reasoning_effort).toBe('low')
        expect(groqCreate.mock.calls[2][0]).not.toHaveProperty('reasoning_effort')
        expect(hfChat).not.toHaveBeenCalled()
    })

    it('falls back to Hugging Face when every Groq model fails', async () => {
        vi.stubEnv('HUGGINGFACE_API_KEY', 'hf_test')
        groqCreate.mockRejectedValue(new Error('429'))
        hfChat.mockResolvedValue(reply(HOOKS))
        const result = await run()
        expect(result.error).toBeUndefined()
        expect(result.items.length).toBeGreaterThan(0)
        expect(hfChat).toHaveBeenCalledTimes(1)
        expect(hfChat.mock.calls[0][0].messages[0].role).toBe('system')
    })

    it('reports the AI as unavailable when Hugging Face is not configured', async () => {
        vi.stubEnv('HUGGINGFACE_API_KEY', '')
        groqCreate.mockRejectedValue(new Error('429'))
        const result = await run()
        expect(result.items).toEqual([])
        expect(result.error).toBeTruthy()
        expect(hfChat).not.toHaveBeenCalled()
    }, 30_000)

    it('survives Hugging Face failing too (no credits)', async () => {
        vi.stubEnv('HUGGINGFACE_API_KEY', 'hf_test')
        groqCreate.mockRejectedValue(new Error('429'))
        hfChat.mockRejectedValue(new Error('Purchase pre-paid credits'))
        const result = await run()
        expect(result.items).toEqual([])
        expect(result.error).toBeTruthy()
    }, 30_000)
})
