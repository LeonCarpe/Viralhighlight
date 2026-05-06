import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { sql } from '@/lib/db'

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.id) {
            return NextResponse.json(
                { error: 'auth_required', message: 'Please sign in.' },
                { status: 401 }
            )
        }

        const userId = session.user.id
        const body = await request.json()
        const { generationId, rating } = body

        if (!generationId || !Number.isInteger(generationId)) {
            return NextResponse.json({ error: 'Invalid generationId' }, { status: 400 })
        }

        if (![1, -1].includes(rating)) {
            return NextResponse.json({ error: 'Rating must be 1 or -1' }, { status: 400 })
        }

        // Verify ownership (prevent IDOR) and update rating
        const result = await sql`
            UPDATE generation_history
            SET rating = ${rating}, rated_at = NOW()
            WHERE id = ${generationId} AND user_id = ${userId}
            RETURNING id
        `.catch((err: unknown) => {
            console.error('[Rate] Update failed:', err)
            return []
        })

        if (!result?.length) {
            return NextResponse.json(
                { error: 'Generation not found or unauthorized' },
                { status: 404 }
            )
        }

        return NextResponse.json({ ok: true, generationId })
    } catch (error: any) {
        console.error('API Error in /api/tools/rate:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}
