import { NextRequest, NextResponse } from 'next/server'
import { viralLibraryDB } from '@/lib/data/viral-library-db'

export async function GET(req: NextRequest) {
    const url = req.nextUrl
    const platform = url.searchParams.get('platform')?.toLowerCase().trim() ?? ''
    const niche = url.searchParams.get('niche')?.toLowerCase().trim() ?? ''
    const hookType = url.searchParams.get('hookType')?.toLowerCase().trim() ?? ''
    const sort = url.searchParams.get('sort') ?? 'viral' // 'viral' | 'engagement' | 'recent'
    const limit = Math.min(parseInt(url.searchParams.get('limit') ?? '24'), 50)
    const page = Math.max(parseInt(url.searchParams.get('page') ?? '0'), 0)

    let results = [...viralLibraryDB]

    // Filter
    if (platform) results = results.filter(v => v.platform === platform)
    if (niche) results = results.filter(v => v.niche.toLowerCase() === niche)
    if (hookType) results = results.filter(v => v.hookType === hookType)

    // Sort
    if (sort === 'engagement') {
        results.sort((a, b) => b.engagementRate - a.engagementRate)
    } else if (sort === 'recent') {
        results.sort((a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime())
    } else {
        results.sort((a, b) => b.viralityScore - a.viralityScore)
    }

    const total = results.length
    const paginated = results.slice(page * limit, page * limit + limit)

    // Aggregate metadata for filter counts
    const niches = [...new Set(viralLibraryDB.map(v => v.niche))].sort()
    const platforms = [...new Set(viralLibraryDB.map(v => v.platform))].sort()
    const hookTypes = [...new Set(viralLibraryDB.map(v => v.hookType))].sort()

    return NextResponse.json({
        posts: paginated,
        total,
        page,
        hasMore: (page + 1) * limit < total,
        meta: { niches, platforms, hookTypes },
    })
}
