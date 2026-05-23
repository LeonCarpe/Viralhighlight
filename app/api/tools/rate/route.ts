import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { sql } from '@/lib/db'

export async function POST(request: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json().catch(() => null)
    if (!body) return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })

    const { generationId, itemIndex, rating } = body

    if (!generationId || itemIndex === undefined || ![1, -1].includes(rating)) {
        return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
    }

    // user_id check prevents a user from rating another user's generation
    await sql`
        UPDATE generation_history
        SET rating = ${rating},
            rated_item_index = ${itemIndex},
            rated_at = NOW()
        WHERE id = ${generationId}
          AND user_id = ${session.user.id}
    `.catch((err: unknown) => console.error('[Rate] Update failed:', err))

    return NextResponse.json({ ok: true })
}
