/**
 * Apify API client — async run + poll + multi-key rotation.
 *
 * Key resolution order:
 *   1. APIFY_API_KEYS  (comma-separated, e.g. "key1,key2")
 *   2. APIFY_API_KEY   (single key, backward-compatible)
 *
 * On auth/quota failure (HTTP 401/402/429) the offending key is marked bad
 * and the next key is tried automatically (700ms delay between attempts).
 */

import { getActiveKeys, markKeyFailed } from './key-manager'

export { isApifyConfigured } from './key-manager'

const BASE = 'https://api.apify.com/v2'
const POLL_INTERVAL_MS = 2_000
const MAX_WAIT_MS = 55_000   // stay under Vercel's 60s function timeout
const RETRY_DELAY_MS = 100   // minimal delay between key retries (async start)

// ── Internal helpers ──────────────────────────────────────────────────────────

interface RunStatus {
    id: string
    status: 'READY' | 'RUNNING' | 'SUCCEEDED' | 'FAILED' | 'TIMED-OUT' | 'ABORTING' | 'ABORTED'
    defaultDatasetId: string
}

interface StartRunResult {
    runId: string | null
    /** true = auth/quota error → caller should mark key as failed */
    fatalError: boolean
}

async function startRun(actorId: string, input: object, token: string): Promise<StartRunResult> {
    try {
        const res = await fetch(`${BASE}/acts/${actorId}/runs?token=${token}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(input),
            signal: AbortSignal.timeout(7_000),  // must be < Vercel Hobby 10s limit
        })
        if (!res.ok) {
            const body = await res.text().catch(() => '')
            const fatalError = res.status === 401 || res.status === 402 || res.status === 429
            console.error(
                `[apify] startRun ${actorId} → HTTP ${res.status}` +
                `${fatalError ? ' (key failed)' : ''}: ${body.slice(0, 150)}`
            )
            return { runId: null, fatalError }
        }
        const data = await res.json()
        return { runId: data?.data?.id ?? null, fatalError: false }
    } catch (err) {
        console.error(`[apify] startRun ${actorId}:`, err)
        return { runId: null, fatalError: false }
    }
}

async function waitForRun(runId: string, token: string): Promise<string | null> {
    const deadline = Date.now() + MAX_WAIT_MS
    while (Date.now() < deadline) {
        await new Promise(r => setTimeout(r, POLL_INTERVAL_MS))
        try {
            const res = await fetch(`${BASE}/actor-runs/${runId}?token=${token}`, {
                signal: AbortSignal.timeout(10_000),
            })
            if (!res.ok) continue
            const data: { data: RunStatus } = await res.json()
            const run = data.data
            if (run.status === 'SUCCEEDED') return run.defaultDatasetId
            if (['FAILED', 'TIMED-OUT', 'ABORTED'].includes(run.status)) {
                console.error(`[apify] run ${runId} ended with status: ${run.status}`)
                return null
            }
        } catch {
            // transient poll error — keep trying
        }
    }
    console.error(`[apify] run ${runId} timed out after ${MAX_WAIT_MS}ms`)
    return null
}

async function fetchDataset<T>(datasetId: string, token: string, limit = 50): Promise<T[]> {
    try {
        const res = await fetch(
            `${BASE}/datasets/${datasetId}/items?token=${token}&limit=${limit}&clean=true`,
            { signal: AbortSignal.timeout(15_000) }
        )
        if (!res.ok) return []
        return (await res.json()) as T[]
    } catch (err) {
        console.error(`[apify] fetchDataset ${datasetId}:`, err)
        return []
    }
}

// ── Public API ────────────────────────────────────────────────────────────────

/**
 * Run an actor and return dataset items.
 * Rotates through all configured API keys on auth/quota failure.
 */
export async function runActor<T>(
    actorId: string,
    input: object,
    limit = 50
): Promise<T[] | null> {
    const keys = getActiveKeys()
    if (!keys.length) {
        console.error('[apify] no API keys available — set APIFY_API_KEYS or APIFY_API_KEY')
        return null
    }

    for (let attempt = 0; attempt < keys.length; attempt++) {
        const token = keys[attempt]
        const label = `key[${attempt + 1}/${keys.length}]`

        if (attempt > 0) {
            await new Promise(r => setTimeout(r, RETRY_DELAY_MS))
            console.info(`[apify] ${label} retrying ${actorId}`)
        }

        const { runId, fatalError } = await startRun(actorId, input, token)
        if (!runId) {
            if (fatalError) markKeyFailed(token)
            console.warn(`[apify] ${label} startRun failed${fatalError ? ' (key marked bad)' : ''} — trying next`)
            continue
        }

        const datasetId = await waitForRun(runId, token)
        if (!datasetId) {
            console.warn(`[apify] ${label} run did not succeed — trying next key`)
            continue
        }

        const results = await fetchDataset<T>(datasetId, token, limit)
        console.info(`[apify] ${label} ✓  ${actorId} → ${results.length} items`)
        return results
    }

    console.error(`[apify] all ${keys.length} key(s) exhausted for actor: ${actorId}`)
    return null
}

/** Returns the first active key (backward-compat helper). */
export function getApifyToken(): string | undefined {
    return getActiveKeys()[0]
}

/**
 * Start an actor run without waiting for it to complete.
 * Returns the runId within ~3-5s (well under Vercel Hobby's 10s limit).
 */
export async function startActorRunAsync(
    actorId: string,
    input: object
): Promise<string | null> {
    const keys = getActiveKeys()
    if (!keys.length) {
        console.error('[apify] no API keys available')
        return null
    }
    for (let i = 0; i < keys.length; i++) {
        const token = keys[i]
        if (i > 0) await new Promise(r => setTimeout(r, RETRY_DELAY_MS))
        const { runId, fatalError } = await startRun(actorId, input, token)
        if (runId) return runId
        if (fatalError) markKeyFailed(token)
    }
    return null
}

/**
 * Poll a run status and fetch results if succeeded.
 * Each call completes in < 5s — safe for Vercel Hobby.
 */
export async function pollActorRunStatus<T>(
    runId: string,
    limit = 50
): Promise<{ status: 'running' | 'succeeded' | 'failed'; items?: T[] }> {
    const keys = getActiveKeys()
    if (!keys.length) return { status: 'failed' }
    const token = keys[0]

    try {
        const res = await fetch(`${BASE}/actor-runs/${runId}?token=${token}`, {
            signal: AbortSignal.timeout(8_000),
        })
        if (!res.ok) return { status: 'failed' }
        const data: { data: RunStatus } = await res.json()
        const run = data.data

        if (run.status === 'SUCCEEDED') {
            const items = await fetchDataset<T>(run.defaultDatasetId, token, limit)
            return { status: 'succeeded', items }
        }
        if (['FAILED', 'TIMED-OUT', 'ABORTED', 'ABORTING'].includes(run.status)) {
            return { status: 'failed' }
        }
        return { status: 'running' }
    } catch {
        return { status: 'running' } // Transient error — assume still running
    }
}
