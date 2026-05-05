import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { sql } from '@/lib/db'
import { sendSurveyNotificationEmail } from '@/lib/email'
import { authOptions } from '@/lib/auth'

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { stars, opinion, improvements } = await request.json()

        // Validate input
        if (!stars || stars < 1 || stars > 5) {
            return NextResponse.json(
                { error: 'Stars must be between 1 and 5' },
                { status: 400 }
            )
        }

        const userId = session.user.id as string
        const opinionText = (opinion || '').trim() || null
        const improvementsText = (improvements || '').trim() || null

        // Save survey response
        await sql`
            INSERT INTO user_surveys (user_id, stars, opinion, improvements)
            VALUES (${userId}, ${stars}, ${opinionText}, ${improvementsText})
        `

        // Mark survey as completed
        await sql`
            UPDATE users
            SET survey_completed_at = NOW(), updated_at = NOW()
            WHERE id = ${userId}
        `

        // Send email notification
        try {
            await sendSurveyNotificationEmail({
                userEmail: session.user.email || '',
                userName: session.user.name || 'Usuario',
                stars,
                opinion: opinionText || '',
                improvements: improvementsText || '',
            })
        } catch (emailErr) {
            console.error('[survey] Email notification failed:', emailErr)
            // Don't fail the request if email fails
        }

        return NextResponse.json({ ok: true })
    } catch (error) {
        console.error('[survey/submit] Error:', error)
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        )
    }
}
