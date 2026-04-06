import { NextRequest, NextResponse } from 'next/server'
import { pollActorRunStatus } from '@/lib/scrapers/apify/client'
import { normalizePost } from '@/lib/scrapers/apify/instagram'
import { normalizeTikTokPost } from '@/lib/scrapers/apify/tiktok'
import { analyzeAccountVideos } from '@/lib/viral-analysis'
import type { SocialPost } from '@/lib/social/types'

/**
 * GET /api/viral-radar/browse-account/status
 *
 * Query params: jobId, platform, username, limit
 *
 * Polls an Apify actor run status. Each call < 5s (safe on Vercel Hobby).
 * Returns:
 *   { pending: true }                    — still running
 *   { error: string }                    — failed
 *   { account, all_posts, ... }          — succeeded (same shape as POST)
 */
export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url)
    const jobId = searchParams.get('jobId')
    const platform = searchParams.get('platform') as 'instagram' | 'tiktok' | null
    const username = searchParams.get('username') ?? ''
    const limit = parseInt(searchParams.get('limit') ?? '30', 10)

    if (!jobId || !platform || !username) {
        return NextResponse.json({ error: 'Missing jobId, platform or username' }, { status: 400 })
    }
    if (!['instagram', 'tiktok'].includes(platform)) {
        return NextResponse.json({ error: 'Invalid platform' }, { status: 400 })
    }

    try {
        const result = await pollActorRunStatus<Record<string, unknown>>(jobId, limit)

        console.log(`[status/${jobId}] apify_status=${result.status} items=${result.items?.length ?? 0}`)
        if (result.items?.length) {
            console.log(`[status/${jobId}] first item keys:`, Object.keys(result.items[0]).join(', '))
        }

        if (result.status === 'running') {
            return NextResponse.json({ pending: true })
        }

        if (result.status === 'failed') {
            return NextResponse.json({ error: `No se encontraron publicaciones para @${username}. La cuenta puede ser privada o el usuario incorrecto.` }, { status: 502 })
        }
        if (!result.items?.length) {
            return NextResponse.json(
                { error: `No se encontraron publicaciones para @${username}. La cuenta puede ser privada, muy nueva, o el usuario incorrecto.` },
                { status: 404 }
            )
        }

        // Detect Apify error objects returned as dataset items (e.g. no_items, private account)
        const firstItem = result.items[0] as Record<string, unknown>
        if (typeof firstItem?.error === 'string') {
            const desc = (firstItem.errorDescription as string) ?? firstItem.error
            console.error(`[status/${jobId}] Apify actor error item: ${firstItem.error} — ${desc}`)
            return NextResponse.json(
                { error: `No se encontraron publicaciones para @${username}. La cuenta puede ser privada o el usuario incorrecto.` },
                { status: 422 }
            )
        }

        // Normalize raw Apify items to ScrapedInstagramPost, then to SocialPost
        const posts: SocialPost[] = result.items
            .map((item): SocialPost | null => {
                if (platform === 'instagram') {
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    const scraped = normalizePost(item as any, username)
                    // Only include videos/reels, skip photos and carousels
                    if (!scraped.is_video && !scraped.is_reel) return null
                    return {
                        platform: 'instagram',
                        username,
                        // Use shortcode as video_id so transcription and hover-resolve work correctly
                        video_id: scraped.shortcode || scraped.post_id,
                        caption: scraped.caption,
                        views: scraped.views,
                        likes: scraped.likes,
                        comments: scraped.comments,
                        shares: 0,
                        timestamp: scraped.timestamp,
                        video_url: scraped.video_url || `https://www.instagram.com/reel/${scraped.shortcode}/`,
                        thumbnail: scraped.thumbnail,
                        duration_seconds: scraped.duration_seconds,
                        hashtags: scraped.hashtags,
                        is_short: true,
                        is_demo: false,
                    }
                } else {
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    const scraped = normalizeTikTokPost(item as any, username)
                    if (!scraped) return null
                    return {
                        platform: 'tiktok',
                        username,
                        video_id: scraped.post_id,
                        caption: scraped.caption,
                        views: scraped.views,
                        likes: scraped.likes,
                        comments: scraped.comments,
                        shares: 0,
                        timestamp: scraped.timestamp,
                        video_url: scraped.video_url,
                        thumbnail: scraped.thumbnail,
                        duration_seconds: scraped.duration_seconds,
                        hashtags: scraped.hashtags,
                        is_short: true,
                        is_demo: false,
                    }
                }
            })
            .filter((p): p is SocialPost => p !== null)

        if (!posts.length) {
            return NextResponse.json({ error: 'No valid posts found in actor results' }, { status: 502 })
        }

        const analysis = analyzeAccountVideos(username, posts)

        // Extract profile data from first scraped item
        // Instagram scraper fields: ownerFullName, ownerProfilePicUrl, followersCount
        // TikTok scraper fields: authorMeta.name, authorMeta.avatar, authorMeta.fans
        const rawFirst = result.items[0] as Record<string, unknown>
        const authorMeta = rawFirst?.authorMeta as Record<string, unknown> | undefined

        const profilePic =
            (rawFirst?.ownerProfilePicUrl as string | undefined) ||
            (authorMeta?.avatar as string | undefined) ||
            ''

        const displayName =
            (rawFirst?.ownerFullName as string | undefined) ||
            (rawFirst?.displayName as string | undefined) ||
            (authorMeta?.name as string | undefined) ||
            username

        const followerCount =
            (rawFirst?.followersCount as number | undefined) ||
            (authorMeta?.fans as number | undefined) ||
            undefined

        const account = {
            platform,
            username,
            display_name: displayName,
            thumbnail: profilePic,
            follower_count: followerCount,
            profile_url: platform === 'tiktok'
                ? `https://www.tiktok.com/@${username}`
                : `https://www.instagram.com/${username}/`,
            is_demo: false,
        }

        return NextResponse.json({
            account,
            all_posts: analysis.all_posts,
            viral_candidates: analysis.viral_candidates,
            baseline: analysis.baseline,
            is_demo: false,
            total: analysis.all_posts.length,
        })
    } catch (err) {
        console.error('[browse-account/status]', err)
        return NextResponse.json({ error: 'Status check failed' }, { status: 500 })
    }
}
