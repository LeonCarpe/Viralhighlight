import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { sql } from '@/lib/db'

export async function GET(_req: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const rows = await sql`
            SELECT id, tool_slug, input_data, results, locale, credits_used, created_at
            FROM generation_history
            WHERE user_id = ${session.user.id}
            ORDER BY created_at DESC
            LIMIT 50
        `
        return NextResponse.json({ history: rows })
    } catch (err) {
        console.error('[History] GET error:', err)
        return NextResponse.json({ history: [] })
    }
}

export async function POST(req: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json().catch(() => null)
    if (!body) return NextResponse.json({ error: 'Invalid body' }, { status: 400 })

    const { toolSlug, inputData, results, locale, creditsUsed } = body

    try {
        await sql`
            INSERT INTO generation_history (user_id, tool_slug, input_data, results, locale, credits_used)
            VALUES (${session.user.id}, ${toolSlug}, ${JSON.stringify(inputData)}, ${results}, ${locale ?? 'en'}, ${creditsUsed ?? 1})
        `
        // Keep only last 50 per user
        await sql`
            DELETE FROM generation_history
            WHERE user_id = ${session.user.id}
            AND id NOT IN (
                SELECT id FROM generation_history
                WHERE user_id = ${session.user.id}
                ORDER BY created_at DESC
                LIMIT 50
            )
        `
        return NextResponse.json({ ok: true })
    } catch (err) {
        console.error('[History] POST error:', err)
        return NextResponse.json({ error: 'Failed to save' }, { status: 500 })
    }
}
