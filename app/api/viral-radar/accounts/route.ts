import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { sql } from '@/lib/db'
import { z } from 'zod'

const VALID_PLATFORMS = ['tiktok', 'instagram', 'youtube', 'twitter'] as const

const addAccountSchema = z.object({
    platform: z.enum(VALID_PLATFORMS),
    handle: z.string().min(1).max(100).regex(/^@?[\w.]+$/),
    displayName: z.string().min(1).max(150),
    profileUrl: z.string().url().max(300),
    followerCount: z.number().int().min(0).optional(),
    avatarUrl: z.string().url().max(300).optional(),
})

export async function GET() {
    const session = await getServerSession(authOptions)

    if (!session) {
        const { demoAccounts } = await import('@/lib/viral-radar/demo-data')
        return NextResponse.json({ accounts: demoAccounts, demo: true })
    }

    const accounts = await sql`
        SELECT * FROM tracked_accounts
        WHERE user_id = ${session.user.id} AND is_active = true
        ORDER BY created_at DESC
    `
    return NextResponse.json({ accounts })
}

export async function POST(req: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json().catch(() => null)
    if (!body) return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })

    const parsed = addAccountSchema.safeParse(body)
    if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 })
    }

    const { platform, handle, displayName, profileUrl, followerCount, avatarUrl } = parsed.data
    const cleanHandle = handle.startsWith('@') ? handle : `@${handle}`

    const rows = await sql`
        INSERT INTO tracked_accounts (user_id, platform, handle, display_name, profile_url, follower_count, avatar_url)
        VALUES (${session.user.id}, ${platform}, ${cleanHandle}, ${displayName}, ${profileUrl}, ${followerCount ?? 0}, ${avatarUrl ?? null})
        RETURNING *
    `
    return NextResponse.json({ account: rows[0] }, { status: 201 })
}

export async function DELETE(req: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const id = req.nextUrl.searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

    await sql`
        UPDATE tracked_accounts SET is_active = false
        WHERE id = ${id} AND user_id = ${session.user.id}
    `
    return NextResponse.json({ success: true })
}
