import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { checkAndDeductCredits } from '@/lib/credits/service'
import { detectHook } from '@/lib/hook-detection'
import { analyzeScript } from '@/lib/script-analysis'
import { sql } from '@/lib/db'

/**
 * POST /api/viral-radar/video
 *
 * Full video analysis: hook detection + script structure + viral reasoning.
 * Stores results in viral_analysis table for caching.
 *
 * Body:
 *   {
 *     videoId: string
 *     platform: string
 *     caption: string
 *     views?: number
 *     likes?: number
 *     comments?: number
 *     shares?: number
 *     videoUrl?: string
 *     thumbnail?: string
 *     transcript?: string
 *     viralScore?: number
 *     username?: string
 *   }
 *
 * Cost: 2 credits
 */
export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => null)
        if (!body?.videoId || !body?.platform || !body?.caption) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
        }

        const session = await getServerSession(authOptions)
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // Check for existing cached analysis before charging credits
        const existingVideo = await sql`
            SELECT vv.id, va.hook_text, va.hook_type, va.hook_strength_score,
                   va.hook_explanation, va.script_structure, va.viral_elements,
                   va.viral_reasoning, va.replication_steps
            FROM viral_videos vv
            LEFT JOIN viral_analysis va ON va.video_id = vv.id AND va.user_id = ${session.user.id}
            WHERE vv.platform = ${body.platform} AND vv.video_id = ${body.videoId}
            LIMIT 1
        `.catch(() => [])

        if (existingVideo[0]?.hook_text) {
            const row = existingVideo[0]
            return NextResponse.json({
                hook: {
                    hook_text: row.hook_text,
                    hook_type: row.hook_type,
                    hook_strength_score: row.hook_strength_score,
                    hook_explanation: row.hook_explanation,
                },
                script: {
                    hook: row.hook_text,
                    structure: row.script_structure?.structure ?? [],
                    viral_elements: row.viral_elements ?? [],
                    viral_reasoning: row.viral_reasoning,
                    replication_steps: row.replication_steps ?? [],
                },
                viral_video_id: row.id,
                cached: true,
            })
        }

        const userRow = await sql`SELECT plan FROM users WHERE id = ${session.user.id} LIMIT 1`
        const plan = userRow[0]?.plan ?? 'free'

        const credit = await checkAndDeductCredits(session.user.id, 2, 'video-analysis', '')
        if (!credit.ok) {
            return NextResponse.json(
                { error: 'Insufficient credits', creditsRemaining: credit.remaining },
                { status: 402 }
            )
        }

        const {
            videoId, platform, caption,
            views = 0, likes = 0, comments = 0, shares = 0, saves,
            videoUrl = '', thumbnail = '', transcript, viralScore = 0,
            username = '',
        } = body as {
            videoId: string; platform: string; caption: string
            views?: number; likes?: number; comments?: number
            shares?: number; saves?: number; videoUrl?: string; thumbnail?: string
            transcript?: string; viralScore?: number; username?: string
        }

        const [hook, script] = await Promise.all([
            detectHook(caption, transcript, plan),
            analyzeScript(caption, views, likes, comments, plan),
        ])

        // Upsert video record
        const videoRows = await sql`
            INSERT INTO viral_videos (
                platform, username, video_id, video_url, thumbnail, caption,
                views, likes, comments, shares, saves, viral_score, engagement_rate
            ) VALUES (
                ${platform}, ${username}, ${videoId}, ${videoUrl}, ${thumbnail}, ${caption},
                ${views}, ${likes}, ${comments}, ${shares}, ${saves ?? null},
                ${viralScore},
                ${views > 0 ? (likes + comments + shares + (saves ?? 0)) / views : 0}
            )
            ON CONFLICT (platform, video_id) DO UPDATE SET
                views = EXCLUDED.views,
                likes = EXCLUDED.likes,
                viral_score = EXCLUDED.viral_score
            RETURNING id
        `.catch(() => [])

        const videoDbId = videoRows[0]?.id ?? null

        if (videoDbId && (hook || script)) {
            await sql`
                INSERT INTO viral_analysis (
                    video_id, user_id,
                    hook_text, hook_type, hook_strength_score, hook_explanation,
                    script_structure, viral_elements, viral_reasoning, replication_steps
                ) VALUES (
                    ${videoDbId}, ${session.user.id},
                    ${hook?.hook_text ?? null}, ${hook?.hook_type ?? null},
                    ${hook?.hook_strength_score ?? null}, ${hook?.hook_explanation ?? null},
                    ${script ? JSON.stringify({ hook: script.hook, structure: script.structure }) : null},
                    ${script?.viral_elements ?? []},
                    ${script?.viral_reasoning ?? null},
                    ${script?.replication_steps ?? []}
                )
                ON CONFLICT (video_id, user_id) DO UPDATE SET
                    hook_text = EXCLUDED.hook_text,
                    viral_reasoning = EXCLUDED.viral_reasoning,
                    replication_steps = EXCLUDED.replication_steps
            `.catch(() => {/* non-critical */})
        }

        if (hook) {
            await sql`
                INSERT INTO viral_hooks (platform, hook_text, hook_type, strength_score, views_when_detected, source_video_id)
                VALUES (${platform}, ${hook.hook_text}, ${hook.hook_type}, ${hook.hook_strength_score}, ${views}, ${videoId})
            `.catch(() => {/* non-critical */})
        }

        return NextResponse.json({
            hook,
            script,
            viral_video_id: videoDbId,
            creditsRemaining: credit.remaining,
            cached: false,
        })
    } catch (err) {
        console.error('[/api/viral-radar/video]', err)
        return NextResponse.json({ error: 'Video analysis failed' }, { status: 500 })
    }
}
