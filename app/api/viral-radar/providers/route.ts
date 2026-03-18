import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { providerManager } from '@/lib/scrapers/provider-manager'

/**
 * GET /api/viral-radar/providers
 *
 * Returns the status of all scraper providers (configured, available, usage stats).
 * Useful for admin dashboards and debugging.
 * Requires authentication.
 */
export async function GET() {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    return NextResponse.json({
        providers: providerManager.getProviderStatus(),
        stats: providerManager.getStats(),
        hasActiveProviders: providerManager.hasActiveProviders(),
    })
}
