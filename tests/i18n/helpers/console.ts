import { afterEach, beforeEach, expect, vi, type MockInstance } from 'vitest'

export interface ConsoleGuard {
    error: MockInstance
    warn: MockInstance
}

/** Fails any test that logs console.error / console.warn, unless it clears the spy after an expected call. */
export function installConsoleGuard(): ConsoleGuard {
    const guard = {} as ConsoleGuard
    beforeEach(() => {
        guard.error = vi.spyOn(console, 'error').mockImplementation(() => {})
        guard.warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    })
    afterEach(() => {
        const errors = guard.error.mock.calls
        const warnings = guard.warn.mock.calls
        vi.restoreAllMocks()
        expect({ errors, warnings }).toEqual({ errors: [], warnings: [] })
    })
    return guard
}
