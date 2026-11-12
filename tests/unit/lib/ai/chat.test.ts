import { beforeEach, describe, expect, it, vi } from 'vitest'

const groqCreate = vi.fn()
const hfChat = vi.fn()
vi.mock('openai', () => ({ default: class { chat = { completions: { create: groqCreate } } } }))
vi.mock('@huggingface/inference', () => ({ InferenceClient: class { chatCompletion = hfChat } }))

const ok = (content: string) => ({ choices: [{ message: { content }, finish_reason: 'stop' }] })
const messages = [{ role: 'user' as const, content: 'hi' }]

beforeEach(() => {
    groqCreate.mockReset()
    hfChat.mockReset()
    vi.stubEnv('GROQ_API_KEY', 'test')
    vi.stubEnv('HUGGINGFACE_API_KEY', 'hf_test')
})

describe('chatWithFallback', () => {
    it('tries the preferred model first, then the rest in order', async () => {
        const { chatWithFallback } = await import('@/lib/ai/chat')
        groqCreate.mockRejectedValueOnce(new Error('429')).mockResolvedValueOnce(ok('done'))
        const res = await chatWithFallback({ messages, temperature: 0.3, maxTokens: 50, preferredModel: 'openai/gpt-oss-120b' })
        expect(res).toEqual({ content: 'done', model: 'openai/gpt-oss-20b' })
        expect(groqCreate.mock.calls.map(([a]) => a.model)).toEqual(['openai/gpt-oss-120b', 'openai/gpt-oss-20b'])
    })

    it('strips <think> blocks and treats empty content as a failure', async () => {
        const { chatWithFallback } = await import('@/lib/ai/chat')
        groqCreate.mockResolvedValueOnce(ok('<think>hmm</think>')).mockResolvedValueOnce(ok('<think>x</think>answer'))
        const res = await chatWithFallback({ messages, temperature: 0, maxTokens: 50 })
        expect(res?.content).toBe('answer')
        expect(groqCreate).toHaveBeenCalledTimes(2)
    })

    it('restricted model lists (vision) never fall through to Hugging Face', async () => {
        const { chatWithFallback, GROQ_VISION_MODEL } = await import('@/lib/ai/chat')
        groqCreate.mockRejectedValue(new Error('down'))
        const res = await chatWithFallback({ messages, temperature: 0, maxTokens: 50, models: [GROQ_VISION_MODEL] })
        expect(res).toBeNull()
        expect(groqCreate).toHaveBeenCalledTimes(1)
        expect(hfChat).not.toHaveBeenCalled()
    })

    it('uses Hugging Face directly when there is no Groq key', async () => {
        const { chatWithFallback } = await import('@/lib/ai/chat')
        vi.stubEnv('GROQ_API_KEY', '')
        hfChat.mockResolvedValue(ok('from hf'))
        const res = await chatWithFallback({ messages, temperature: 0, maxTokens: 50 })
        expect(res?.content).toBe('from hf')
        expect(groqCreate).not.toHaveBeenCalled()
    })
})
