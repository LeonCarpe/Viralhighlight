import { NextRequest, NextResponse } from 'next/server'
import { viralLibraryDB } from '@/lib/data/viral-library-db'

export async function GET(req: NextRequest) {
    const { searchParams } = req.nextUrl

    const search = (searchParams.get('search') ?? '').toLowerCase()
    const platform = searchParams.get('platform') ?? 'all'
    const niche = searchParams.get('niche') ?? 'all'
    const category = searchParams.get('category') ?? 'all'
    const hookType = searchParams.get('hookType') ?? 'all'
    const sort = searchParams.get('sort') ?? 'viral_score'
    const minViews = Number(searchParams.get('minViews') ?? 0)
    const maxViews = Number(searchParams.get('maxViews') ?? Infinity)
    const limit = Math.min(Number(searchParams.get('limit') ?? 20), 50)
    const offset = Number(searchParams.get('offset') ?? 0)

    const results = viralLibraryDB.filter(v => {
        if (platform !== 'all' && v.platform !== platform) return false
        if (niche !== 'all' && v.niche !== niche) return false
        if (category !== 'all' && v.contentCategory !== category) return false
        if (hookType !== 'all' && v.hookType !== hookType) return false
        if (v.views < minViews) return false
        if (maxViews !== Infinity && v.views > maxViews) return false
        if (search) {
            const haystack = `${v.hookText} ${v.caption} ${v.niche} ${v.creatorUsername} ${v.patternTags.join(' ')}`.toLowerCase()
            if (!haystack.includes(search)) return false
        }
        return true
    })

    results.sort((a, b) => {
        if (sort === 'views') return b.views - a.views
        if (sort === 'recent') return new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime()
        if (sort === 'engagement') return b.engagementRate - a.engagementRate
        return b.viralityScore - a.viralityScore
    })

    const total = results.length
    const page = results.slice(offset, offset + limit)

    return NextResponse.json({ posts: page, total, offset, limit })
}
