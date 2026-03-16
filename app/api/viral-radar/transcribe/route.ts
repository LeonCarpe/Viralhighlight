import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { transcribeVideo } from '@/lib/transcription'
import { sql } from '@/lib/db'

/**
 * POST /api/viral-radar/transcribe
 *
 * Retrieves or estimates a transcript for a social media video.
 *
 * For Instagram/TikTok: AI estimates transcript from caption.
 * For YouTube: uses video description; falls back to AI estimation.
 *
 * No credits consumed (bundled with account/video analysis).
 *
 * Body: { videoId: string, platform: string, caption: string }
 */
export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => null)
        if (!body?.videoId || !body?.platform || body?.caption == null) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
        }

        const session = await getServerSession(authOptions)
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const userRow = await sql`SELECT plan FROM users WHERE id = ${session.user.id} LIMIT 1`
        const plan = userRow[0]?.plan ?? 'free'

        const { videoId, platform, caption } = body as {
            videoId: string
            platform: string
            caption: string
        }

        // Check DB cache first
        const cached = await sql`
            SELECT vt.transcript, vt.on_screen_text, vt.source
            FROM video_transcripts vt
            JOIN viral_videos vv ON vv.id = vt.video_id
            WHERE vv.platform = ${platform} AND vv.video_id = ${videoId}
            LIMIT 1
        `.catch(() => [])

        if (cached[0]?.transcript) {
            return NextResponse.json({
                transcript: cached[0].transcript,
                caption,
                on_screen_text: cached[0].on_screen_text ?? [],
                source: cached[0].source ?? 'cache',
                cached: true,
            })
        }

        // Generate transcript
        const result = await transcribeVideo(videoId, platform, caption, plan)

        // Persist to DB
        const videoRows = await sql`
            SELECT id FROM viral_videos WHERE platform = ${platform} AND video_id = ${videoId} LIMIT 1
        `.catch(() => [])

        if (videoRows[0]?.id) {
            await sql`
                INSERT INTO video_transcripts (video_id, transcript, caption, on_screen_text, source)
                VALUES (${videoRows[0].id}, ${result.transcript}, ${caption}, ${result.on_screen_text}, ${result.source})
                ON CONFLICT (video_id) DO UPDATE SET
                    transcript = EXCLUDED.transcript,
                    source = EXCLUDED.source
            `.catch(() => {/* non-critical */})
        }

        return NextResponse.json({ ...result, cached: false })
    } catch (err) {
        console.error('[/api/viral-radar/transcribe]', err)
        return NextResponse.json({ error: 'Transcription failed' }, { status: 500 })
    }
}
