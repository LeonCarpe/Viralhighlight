import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { sql } from '@/lib/db'

export async function GET() {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ items: [] })

    const items = await sql`
        SELECT * FROM saved_inspirations
        WHERE user_id = ${session.user.id}
        ORDER BY created_at DESC
    `
    return NextResponse.json({ items })
}

export async function POST(req: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 })

    const body = await req.json()
    const { type, itemId, data } = body as { type: string; itemId: string; data: Record<string, unknown> }

    if (!type || !itemId) return NextResponse.json({ error: 'Invalid input' }, { status: 400 })

    const rows = await sql`
        INSERT INTO saved_inspirations (user_id, type, item_id, data)
        VALUES (${session.user.id}, ${type}, ${itemId}, ${JSON.stringify(data)})
        ON CONFLICT (user_id, item_id) DO UPDATE SET data = EXCLUDED.data, created_at = now()
        RETURNING *
    `
    return NextResponse.json({ item: rows[0] })
}

export async function DELETE(req: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 })

    const { itemId } = await req.json()
    if (!itemId) return NextResponse.json({ error: 'Invalid input' }, { status: 400 })

    await sql`
        DELETE FROM saved_inspirations
        WHERE user_id = ${session.user.id} AND item_id = ${itemId}
    `
    return NextResponse.json({ success: true })
}
