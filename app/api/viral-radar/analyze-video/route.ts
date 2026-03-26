import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { checkAndDeductCredits } from '@/lib/credits/service'
import { detectHook } from '@/lib/hook-detection'
import { analyzeScript } from '@/lib/script-analysis'
import { sql } from '@/lib/db'

/**
 * POST /api/viral-radar/analyze-video
 *
 * Body:
 *   {
 *     videoId: string
 *     platform: string
 *     caption: string
 *     views: number
 *     likes: number
 *     comments: number
 *     shares?: number
 *     saves?: number
 *     videoUrl?: string
 *     thumbnail?: string
 *     transcript?: string
 *     viralScore?: number
 *   }
 *
 * Cost: 2 credits
 * Returns: { hook, script, viral_video_id }
 */
export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => null)
        if (!body?.videoId || !body?.platform || !body?.caption) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
        }

        // Auth + credits
        const session = await getServerSession(authOptions)
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const userRow = await sql`SELECT plan FROM users WHERE id = ${session.user.id} LIMIT 1`
        const plan = userRow[0]?.plan ?? 'free'

        const credit = await checkAndDeductCredits(session.user.id, 4, 'analyze-video', '')
        if (!credit.ok) {
            return NextResponse.json(
                { error: 'Insufficient credits', creditsRemaining: credit.remaining },
                { status: 402 }
            )
        }

        const {
            videoId, platform, caption,
            views = 0, likes = 0, comments = 0,
            shares = 0, saves,
            videoUrl = '', thumbnail = '',
            transcript, viralScore = 0,
            locale,
        } = body as {
            videoId: string; platform: string; caption: string
            views?: number; likes?: number; comments?: number
            shares?: number; saves?: number; videoUrl?: string; thumbnail?: string
            transcript?: string; viralScore?: number; locale?: string
        }

        // Run hook detection and script analysis in parallel
        const [hook, script] = await Promise.all([
            detectHook(caption, transcript, plan, locale),
            analyzeScript(caption, views, likes, comments, plan, locale),
        ])

        // Upsert video in DB
        const videoRows = await sql`
            INSERT INTO viral_videos (
                platform, username, video_id, video_url, thumbnail, caption,
                views, likes, comments, shares, saves, viral_score, engagement_rate
            ) VALUES (
                ${platform}, '', ${videoId}, ${videoUrl}, ${thumbnail}, ${caption},
                ${views}, ${likes}, ${comments}, ${shares}, ${saves ?? null},
                ${viralScore},
                ${views > 0 ? (likes + comments + (shares ?? 0) + (saves ?? 0)) / views : 0}
            )
            ON CONFLICT (platform, video_id) DO UPDATE SET
                views = EXCLUDED.views,
                likes = EXCLUDED.likes,
                viral_score = EXCLUDED.viral_score
            RETURNING id
        `.catch(() => [])

        const videoDbId = videoRows[0]?.id ?? null

        // Store analysis if video was saved
        if (videoDbId && (hook || script)) {
            await sql`
                INSERT INTO viral_analysis (
                    video_id, user_id,
                    hook_text, hook_type, hook_strength_score, hook_explanation,
                    script_structure, viral_elements, viral_reasoning, replication_steps
                ) VALUES (
                    ${videoDbId}, ${session.user.id},
                    ${hook?.hook_text ?? null},
                    ${hook?.hook_type ?? null},
                    ${hook?.hook_strength_score ?? null},
                    ${hook?.hook_explanation ?? null},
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

        // Store hook in viral_hooks table for pattern learning
        if (hook) {
            await sql`
                INSERT INTO viral_hooks (platform, hook_text, hook_type, strength_score, views_when_detected, source_video_id)
                VALUES (${platform}, ${hook.hook_text}, ${hook.hook_type}, ${hook.hook_strength_score}, ${views}, ${videoId})
                ON CONFLICT DO NOTHING
            `.catch(() => {/* non-critical */})
        }

        return NextResponse.json({
            hook,
            script,
            viral_video_id: videoDbId,
            creditsRemaining: credit.remaining,
        })
    } catch (err) {
        console.error('[analyze-video]', err)
        return NextResponse.json({ error: 'Video analysis failed' }, { status: 500 })
    }
}
