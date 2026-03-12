import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { sql } from '@/lib/db'
import { z } from 'zod'

const VALID_PLATFORMS = ['tiktok', 'instagram', 'youtube', 'twitter'] as const

const PROFILE_URL: Record<string, (h: string) => string> = {
    tiktok: h => `https://www.tiktok.com/@${h}`,
    instagram: h => `https://www.instagram.com/${h}`,
    youtube: h => `https://www.youtube.com/@${h}`,
    twitter: h => `https://twitter.com/${h}`,
}

const addAccountSchema = z.object({
    platform: z.enum(VALID_PLATFORMS),
    handle: z.string().min(1).max(100).regex(/^@?[\w.]+$/),
    displayName: z.string().min(1).max(150).optional(),
    profileUrl: z.string().url().max(300).optional(),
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

    const { platform, followerCount, avatarUrl } = parsed.data
    const cleanHandle = parsed.data.handle.startsWith('@') ? parsed.data.handle : `@${parsed.data.handle}`
    const bareHandle = cleanHandle.replace('@', '')
    const displayName = parsed.data.displayName ?? bareHandle
    const profileUrl = parsed.data.profileUrl ?? PROFILE_URL[platform](bareHandle)

    try {
        const rows = await sql`
            INSERT INTO tracked_accounts (user_id, platform, handle, display_name, profile_url, follower_count, avatar_url)
            VALUES (${session.user.id}, ${platform}, ${cleanHandle}, ${displayName}, ${profileUrl}, ${followerCount ?? 0}, ${avatarUrl ?? null})
            RETURNING *
        `
        return NextResponse.json({ account: rows[0] }, { status: 201 })
    } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : ''
        if (msg.includes('duplicate key') || msg.includes('unique constraint')) {
            return NextResponse.json({ error: 'This account is already being tracked.' }, { status: 409 })
        }
        console.error('[viral-radar/accounts POST]', err)
        return NextResponse.json({ error: 'Failed to add tracker' }, { status: 500 })
    }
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
