/**
 * Demo mode flag.
 *
 * DEMO_MODE=true   → allow demo/fallback data (useful for local dev, demos, previews)
 * DEMO_MODE=false  → strict real-data mode: if a provider fails, surface the error
 *                    instead of silently replacing with fake data (production default)
 *
 * Default: false (strict)
 */
export function isDemoMode(): boolean {
    return process.env.DEMO_MODE === 'true'
}
