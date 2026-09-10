import { NextRequest, NextResponse } from 'next/server'
import { viralLibraryDB } from '@/lib/data/viral-library-db'

export async function GET(req: NextRequest) {
    const url = req.nextUrl
    const q = url.searchParams.get('q')?.toLowerCase().trim() ?? ''
    const platform = url.searchParams.get('platform')?.toLowerCase().trim() ?? ''
    const niche = url.searchParams.get('niche')?.toLowerCase().trim() ?? ''
    const hookType = url.searchParams.get('hookType')?.toLowerCase().trim() ?? ''
    const duration = url.searchParams.get('duration')?.trim() ?? ''
    const lang = url.searchParams.get('lang')?.toLowerCase().trim() ?? ''
    const sort = url.searchParams.get('sort') ?? 'viral' // 'viral' | 'engagement' | 'recent'
    const limit = Math.min(parseInt(url.searchParams.get('limit') ?? '24'), 50)
    const page = Math.max(parseInt(url.searchParams.get('page') ?? '0'), 0)

    let results = [...viralLibraryDB]

    // Text search filter (q)
    if (q) {
        results = results.filter(v =>
            v.hookText.toLowerCase().includes(q) ||
            v.caption.toLowerCase().includes(q) ||
            v.creatorName.toLowerCase().includes(q) ||
            v.creatorUsername.toLowerCase().includes(q) ||
            v.niche.toLowerCase().includes(q) ||
            v.whyItWorked.toLowerCase().includes(q) ||
            v.hashtags.some(h => h.toLowerCase().includes(q))
        )
    }

    // Platform filter
    if (platform) results = results.filter(v => v.platform === platform)
    // Niche filter
    if (niche) results = results.filter(v => v.niche.toLowerCase() === niche)
    // HookType filter
    if (hookType) results = results.filter(v => v.hookType === hookType)

    // Duration filter
    if (duration === 'under15') {
        results = results.filter(v => v.durationSeconds < 15)
    } else if (duration === '15to30') {
        results = results.filter(v => v.durationSeconds >= 15 && v.durationSeconds <= 30)
    } else if (duration === '30to60') {
        results = results.filter(v => v.durationSeconds > 30 && v.durationSeconds <= 60)
    } else if (duration === 'over60') {
        results = results.filter(v => v.durationSeconds > 60)
    }

    // Language filter
    if (lang === 'es') {
        results = results.filter(v => v.language === 'es')
    } else if (lang === 'en') {
        results = results.filter(v => v.language !== 'es')
    }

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
