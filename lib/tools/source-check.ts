import { fetchAccount, fetchAccountVideos, type SocialPlatform, type SocialPost } from '@/lib/social'
import { sql } from '@/lib/db'
import { readVideoMeta } from './video-url'

// The trend detector only generates from recent viral posts; below this many, it refuses before charging.
const MIN_TREND_POSTS = 3

// Tools that analyse a real account or video must confirm it exists before any quota or credit is spent.
// The model only receives numbers computed here from real posts, so it cannot invent frequencies or averages.

const RECENT_WINDOW_DAYS = 30
const RECENT_POSTS_LIMIT = 15
const DAY_MS = 86_400_000

export type PreparedInput = { ok: true; input: Record<string, string> } | { ok: false; error: string; message: string }

interface ProfileRef {
    platform: SocialPlatform
    username: string
}

const PROFILE_PATTERNS: Record<SocialPlatform, RegExp> = {
    tiktok: /tiktok\.com\/@([\w.]+)/i,
    instagram: /instagram\.com\/(?!p\/|reel\/|reels\/|explore\/)@?([\w.]+)/i,
    youtube: /(?:youtube\.com\/(?:@|channel\/|c\/|user\/)|youtu\.be\/@)([\w.-]+)/i,
}

export function profileFromUrl(rawUrl: string): ProfileRef | null {
    for (const platform of Object.keys(PROFILE_PATTERNS) as SocialPlatform[]) {
        const match = rawUrl.match(PROFILE_PATTERNS[platform])
        if (match) return { platform, username: match[1] }
    }
    return null
}

export function summarizeProfile(username: string, posts: SocialPost[], followers?: number): string {
    const now = Date.now()
    const recent = posts.filter(p => now - new Date(p.timestamp).getTime() <= RECENT_WINDOW_DAYS * DAY_MS)
    const postsPerWeek = (recent.length / RECENT_WINDOW_DAYS) * 7
    const avg = (pick: (p: SocialPost) => number) =>
        posts.length ? Math.round(posts.reduce((sum, p) => sum + pick(p), 0) / posts.length) : 0
    const avgViews = avg(p => p.views)
    const avgEngagementRate = avgViews
        ? (((avg(p => p.likes) + avg(p => p.comments) + avg(p => p.shares)) / avgViews) * 100).toFixed(2)
        : '0.00'
    const topCaptions = [...posts]
        .sort((a, b) => b.views - a.views)
        .slice(0, 3)
        .map(p => `"${p.caption.slice(0, 120)}" (${p.views} views)`)

    return [
        `Account: @${username}`,
        followers !== undefined ? `Followers: ${followers}` : null,
        `Posts analysed: ${posts.length} (most recent)`,
        `Posts in the last ${RECENT_WINDOW_DAYS} days: ${recent.length} (about ${postsPerWeek.toFixed(1)} per week)`,
        `Average views per post: ${avgViews}`,
        `Average engagement rate (likes+comments+shares / views): ${avgEngagementRate}%`,
        topCaptions.length ? `Top posts: ${topCaptions.join('; ')}` : null,
    ]
        .filter(Boolean)
        .join('\n')
}

// Returns a computed summary of a real public account, or null if it cannot be confirmed.
// Providers return an empty account (0 followers, no posts) for missing profiles or failed lookups,
// so a profile only counts as real when it has followers or posts.
export async function readProfileSummary(profile: ProfileRef): Promise<string | null> {
    const account = await fetchAccount(profile.platform, profile.username).catch(() => null)
    if (!account || account.is_demo) return null

    const posts = (
        await fetchAccountVideos(profile.platform, profile.username, RECENT_POSTS_LIMIT).catch(() => [])
    ).filter(post => !post.is_demo)
    const isReal = (account.follower_count ?? 0) > 0 || posts.length > 0
    if (!isReal) return null
    return summarizeProfile(profile.username, posts, account.follower_count)
}

const MESSAGES = {
    invalid_video_url: {
        en: "We couldn't read that video. Use a public TikTok or YouTube link (Instagram isn't supported yet).",
        es: 'No pudimos leer ese vídeo. Usa un enlace público de TikTok o YouTube (Instagram aún no está soportado).',
    },
    profile_not_found: {
        en: "We couldn't find that public profile. Check the link or username.",
        es: 'No encontramos ese perfil público. Revisa el enlace o el usuario.',
    },
    no_trend_data: {
        en: "We don't have recent viral posts for this niche yet, so we can't generate trend ideas. Try a broader niche.",
        es: 'Todavía no tenemos posts virales recientes de este nicho, así que no podemos generar ideas. Prueba con un nicho más amplio.',
    },
    unsupported_profile_url: {
        en: 'Use a profile link from TikTok, Instagram or YouTube.',
        es: 'Usa un enlace de perfil de TikTok, Instagram o YouTube.',
    },
} as const

function fail(error: keyof typeof MESSAGES, locale: string): PreparedInput {
    return { ok: false, error, message: MESSAGES[error][locale === 'es' ? 'es' : 'en'] }
}

export async function prepareToolInput(
    toolSlug: string,
    input: Record<string, string>,
    locale: string
): Promise<PreparedInput> {
    if (toolSlug === 'viral-video-analyzer') {
        const meta = await readVideoMeta(typeof input.video_url === 'string' ? input.video_url.trim() : '')
        if (!meta) return fail('invalid_video_url', locale)
        return { ok: true, input: { ...input, video_title: meta.title, video_author: meta.author } }
    }

    if (toolSlug === 'profile-analyzer') {
        const profile =
            profileFromUrl(input.profile_url ?? '') ??
            (input.platform && input.username
                ? { platform: input.platform as SocialPlatform, username: input.username.replace(/^@/, '') }
                : null)
        if (!profile) return fail('unsupported_profile_url', locale)
        const summary = await readProfileSummary(profile)
        if (!summary) return fail('profile_not_found', locale)
        return { ok: true, input: { ...input, profile_data: summary } }
    }

    if (toolSlug === 'competitor-analyzer') {
        const yours = profileFromUrl(input.your_url ?? '')
        const competitor = profileFromUrl(input.competitor_url ?? '')
        if (!yours || !competitor) return fail('unsupported_profile_url', locale)
        const [yourSummary, competitorSummary] = await Promise.all([
            readProfileSummary(yours),
            readProfileSummary(competitor),
        ])
        if (!yourSummary || !competitorSummary) return fail('profile_not_found', locale)
        return {
            ok: true,
            input: { ...input, your_profile_data: yourSummary, competitor_profile_data: competitorSummary },
        }
    }

    if (toolSlug === 'viral-trend-detector') {
        const niche = input.niche || input.topic || ''
        // Fail closed: a missing table or failed query means no data, so nothing is generated or charged
        const [row] = await (niche
            ? sql`
                SELECT count(*)::int AS n FROM viral_videos
                WHERE viral_score >= 60 AND analyzed_at > NOW() - INTERVAL '7 days'
                  AND (niche = ${niche} OR caption ILIKE ${'%' + niche + '%'} OR hashtags::text ILIKE ${'%' + niche + '%'})`
            : sql`
                SELECT count(*)::int AS n FROM viral_videos
                WHERE viral_score >= 60 AND analyzed_at > NOW() - INTERVAL '7 days'`
        ).catch((err: unknown) => {
            console.error('[source-check] trend data query failed:', err)
            return [{ n: 0 }]
        })
        if (row.n < MIN_TREND_POSTS) return fail('no_trend_data', locale)
        return { ok: true, input }
    }

    return { ok: true, input }
}
