import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { sql } from '@/lib/db'
import { z } from 'zod'

const VALID_PLATFORMS = ['tiktok', 'instagram', 'youtube', 'twitter'] as const

const addSchema = z.object({
    platform: z.enum(VALID_PLATFORMS),
    handle: z.string().min(1).max(100),
    niche: z.string().max(100).optional(),
    followerCount: z.number().int().min(0).optional(),
    avgViews: z.number().int().min(0).optional(),
    avgEngagementRate: z.number().min(0).max(100).optional(),
})

export async function GET() {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const rows = await sql`
        SELECT * FROM user_own_accounts
        WHERE user_id = ${session.user.id}
        ORDER BY created_at DESC
    `
    return NextResponse.json({ accounts: rows })
}

export async function POST(req: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json().catch(() => null)
    if (!body) return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })

    const parsed = addSchema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 })

    const { platform, handle, niche, followerCount, avgViews, avgEngagementRate } = parsed.data
    const cleanHandle = handle.startsWith('@') ? handle : `@${handle}`

    try {
        const rows = await sql`
            INSERT INTO user_own_accounts (user_id, platform, handle, niche, follower_count, avg_views, avg_engagement_rate)
            VALUES (${session.user.id}, ${platform}, ${cleanHandle}, ${niche ?? null}, ${followerCount ?? 0}, ${avgViews ?? 0}, ${avgEngagementRate ?? 0})
            RETURNING *
        `
        return NextResponse.json({ account: rows[0] }, { status: 201 })
    } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : ''
        if (msg.includes('duplicate key') || msg.includes('unique constraint')) {
            return NextResponse.json({ error: 'This account is already added.' }, { status: 409 })
        }
        console.error('[my-accounts POST]', err)
        return NextResponse.json({ error: 'Failed to save account' }, { status: 500 })
    }
}

export async function DELETE(req: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const id = req.nextUrl.searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

    await sql`DELETE FROM user_own_accounts WHERE id = ${id} AND user_id = ${session.user.id}`
    return NextResponse.json({ success: true })
}
