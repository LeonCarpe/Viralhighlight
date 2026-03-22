/**
 * Apify multi-key manager.
 *
 * Reads from APIFY_API_KEYS (comma-separated) or falls back to APIFY_API_KEY.
 * Failed keys are tracked within the current serverless instance lifetime.
 */

// Module-level state — persists within the serverless instance
let _keys: string[] = []
let _loaded = false
const _failedKeys = new Set<string>()

function loadKeys(): string[] {
    const multi = process.env.APIFY_API_KEYS
    if (multi) {
        const parsed = multi.split(',').map(k => k.trim()).filter(Boolean)
        if (parsed.length) return parsed
    }
    const single = process.env.APIFY_API_KEY
    if (single?.trim()) return [single.trim()]
    return []
}

function ensureLoaded(): void {
    if (!_loaded) {
        _keys = loadKeys()
        _loaded = true
        if (_keys.length > 0) {
            console.info(`[apify/keys] loaded ${_keys.length} key(s)`)
        }
    }
}

export function isApifyConfigured(): boolean {
    ensureLoaded()
    return _keys.length > 0
}

/** Returns all non-failed keys in order. */
export function getActiveKeys(): string[] {
    ensureLoaded()
    return _keys.filter(k => !_failedKeys.has(k))
}

/** Mark a specific key as failed (auth/quota error). */
export function markKeyFailed(key: string): void {
    if (_failedKeys.has(key)) return
    _failedKeys.add(key)
    ensureLoaded()
    const active = _keys.filter(k => !_failedKeys.has(k)).length
    console.warn(
        `[apify/keys] key …${key.slice(-6)} marked as failed. ` +
        `Active: ${active}/${_keys.length}`
    )
}

export function getKeyStats(): { total: number; active: number; failed: number } {
    ensureLoaded()
    const failed = _keys.filter(k => _failedKeys.has(k)).length
    return { total: _keys.length, active: _keys.length - failed, failed }
}
