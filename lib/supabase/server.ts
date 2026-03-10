// Supabase compatibility stub — viral-radar routes not yet migrated to Neon
// These routes will return 503 until migrated
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function createClient(): Promise<any> {
    const handler: ProxyHandler<object> = {
        get() { return new Proxy({}, handler) },
        apply() { return new Proxy({}, handler) },
    }
    return new Proxy({}, handler)
}
