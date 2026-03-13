import { NextRequest, NextResponse } from 'next/server'
import { viralLibraryDB } from '@/lib/data/viral-library-db'

export async function GET(req: NextRequest) {
    const niche = req.nextUrl.searchParams.get('niche')?.toLowerCase().trim() ?? ''
    const limit = Math.min(parseInt(req.nextUrl.searchParams.get('limit') ?? '12'), 20)

    // Filter by niche (fuzzy match on niche field)
    const filtered = niche
        ? viralLibraryDB.filter(v =>
            v.niche.toLowerCase().includes(niche) ||
            niche.includes(v.niche.toLowerCase()) ||
            v.caption.toLowerCase().includes(niche) ||
            v.hashtags.some(h => h.toLowerCase().includes(niche))
        )
        : viralLibraryDB

    if (filtered.length === 0) {
        return NextResponse.json({ creators: [], niche })
    }

    // Group by creatorUsername and compute aggregate stats
    const byCreator = new Map<string, typeof filtered>()
    for (const v of filtered) {
        const key = `${v.platform}:${v.creatorUsername}`
        if (!byCreator.has(key)) byCreator.set(key, [])
        byCreator.get(key)!.push(v)
    }

    const creators = Array.from(byCreator.entries()).map(([key, videos]) => {
        const [platform, username] = key.split(':')
        const avgVirality = Math.round(videos.reduce((s, v) => s + v.viralityScore, 0) / videos.length)
        const avgEngagement = Math.round(videos.reduce((s, v) => s + v.engagementRate, 0) / videos.length * 10) / 10
        const topVideo = videos.sort((a, b) => b.viralityScore - a.viralityScore)[0]
        const totalViews = videos.reduce((s, v) => s + v.views, 0)

        return {
            id: `${platform}_${username}`,
            platform,
            handle: username.startsWith('@') ? username : `@${username}`,
            displayName: videos[0].creatorName,
            niche: videos[0].niche,
            avgViralityScore: avgVirality,
            avgEngagementRate: avgEngagement,
            totalViews,
            postCount: videos.length,
            topHook: topVideo.hookText,
            topHookType: topVideo.hookType,
            profileUrl: platform === 'tiktok' ? `https://tiktok.com/@${username.replace('@', '')}`
                : platform === 'instagram' ? `https://instagram.com/${username.replace('@', '')}`
                : `https://youtube.com/@${username.replace('@', '')}`,
        }
    })

    const sorted = creators
        .sort((a, b) => b.avgViralityScore - a.avgViralityScore)
        .slice(0, limit)

    return NextResponse.json({ creators: sorted, niche, total: creators.length })
}
