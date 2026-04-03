import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { transcribeVideo, describeVideoVisually } from '@/lib/transcription'
import { sql } from '@/lib/db'

/**
 * POST /api/viral-radar/transcribe-video
 *
 * Body: { videoId, platform, caption?, videoUrl?, locale? }
 *
 * No credit cost — transcription is bundled with video analysis.
 * Returns: { caption, spoken_words, estimated_script, transcript, on_screen_text, source }
 */
export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => null)
        if (!body?.videoId || !body?.platform) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
        }

        const session = await getServerSession(authOptions)
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const userRow = await sql`SELECT plan FROM users WHERE id = ${session.user.id} LIMIT 1`
        const plan = userRow[0]?.plan ?? 'free'

        const { videoId, platform, caption = '', videoUrl, thumbnail, locale } = body as {
            videoId: string
            platform: string
            caption?: string
            videoUrl?: string
            thumbnail?: string
            locale?: string
        }

        // Run transcription + visual description in parallel
        // For Instagram, pass shortcode so instagram-service can extract real video frames
        const instagramShortcode = platform === 'instagram' ? videoId : undefined
        const [result, visual_description] = await Promise.all([
            transcribeVideo(videoId, platform, caption, videoUrl, plan, locale),
            (thumbnail || instagramShortcode) ? describeVideoVisually(thumbnail ?? '', locale, instagramShortcode) : Promise.resolve(null),
        ])

        // When audio is poor/absent/hallucinated, use visual acting notes as the estimated script
        const poorAudio = !result.spoken_words ||
            result.spoken_words.replace(/\s/g, '').length < 30 ||
            result.estimated_script === null   // aiExpandScript detected hallucination
        const estimated_script = (visual_description && poorAudio)
            ? visual_description
            : result.estimated_script

        // Cache transcript if we have a DB record for this video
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

        return NextResponse.json({ ...result, estimated_script, visual_description })
    } catch (err) {
        console.error('[transcribe-video]', err)
        return NextResponse.json({ error: 'Transcription failed' }, { status: 500 })
    }
}
