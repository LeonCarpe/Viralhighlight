import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { generationId, itemIndex, rating } = await request.json()

        if (!generationId || itemIndex === undefined || ![1, -1].includes(rating)) {
            return NextResponse.json({ error: 'Invalid parameters' }, { status: 400 })
        }

        const { sql } = await import('@/lib/db')

        await sql`
            UPDATE generation_history
            SET rating = ${rating}, rated_item_index = ${itemIndex}, rated_at = NOW()
            WHERE id = ${generationId} AND user_id = ${session.user.id}
        `.catch((err: unknown) => {
            console.error('[Rate] Update failed:', err)
            throw err
        })

        return NextResponse.json({ ok: true })
    } catch (error: any) {
        console.error('[Rate] Error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
