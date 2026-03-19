/**
 * Apify API client — shared async run + poll helper.
 *
 * Uses the async run pattern to avoid Vercel serverless timeout limits:
 *   1. POST /acts/{id}/runs          → start run, get runId
 *   2. GET  /actor-runs/{runId}       → poll until SUCCEEDED/FAILED
 *   3. GET  /datasets/{datasetId}/items → fetch results
 *
 * Falls back to synchronous endpoint for small actors where latency < 25s.
 */

const BASE = 'https://api.apify.com/v2'
const POLL_INTERVAL_MS = 2_000
const MAX_WAIT_MS = 55_000  // stay under Vercel's 60s default function timeout

export function getApifyToken(): string | undefined {
    return process.env.APIFY_API_KEY
}

export function isApifyConfigured(): boolean {
    return Boolean(process.env.APIFY_API_KEY)
}

interface RunStatus {
    id: string
    status: 'READY' | 'RUNNING' | 'SUCCEEDED' | 'FAILED' | 'TIMED-OUT' | 'ABORTING' | 'ABORTED'
    defaultDatasetId: string
}

/** Start an actor run and return immediately (async). */
async function startRun(actorId: string, input: object, token: string): Promise<string | null> {
    try {
        const res = await fetch(`${BASE}/acts/${actorId}/runs?token=${token}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(input),
            signal: AbortSignal.timeout(15_000),
        })
        if (!res.ok) {
            const body = await res.text().catch(() => '')
            console.error(`[apify] startRun ${actorId} → HTTP ${res.status}: ${body.slice(0, 200)}`)
            return null
        }
        const data = await res.json()
        return data?.data?.id ?? null
    } catch (err) {
        console.error(`[apify] startRun ${actorId}:`, err)
        return null
    }
}

/** Poll run status until terminal state or timeout. Returns datasetId or null. */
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

/** Fetch all items from an Apify dataset. */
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

/**
 * Run an actor and return dataset items.
 * Uses async pattern (start → poll → fetch) to avoid blocking too long.
 */
export async function runActor<T>(
    actorId: string,
    input: object,
    limit = 50
): Promise<T[] | null> {
    const token = getApifyToken()
    if (!token) return null

    const runId = await startRun(actorId, input, token)
    if (!runId) return null

    const datasetId = await waitForRun(runId, token)
    if (!datasetId) return null

    return fetchDataset<T>(datasetId, token, limit)
}
