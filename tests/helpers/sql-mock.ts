import { vi } from 'vitest'

export type SqlCall = { text: string; values: unknown[] }

/** Tagged-template spy for `sql`. Queue results with mockResolvedValueOnce. */
export const sqlMock = vi.fn()

export function callOf(index: number): SqlCall {
    const [strings, ...values] = sqlMock.mock.calls[index] as [TemplateStringsArray, ...unknown[]]
    return { text: strings.join('?').replace(/\s+/g, ' ').trim(), values }
}
