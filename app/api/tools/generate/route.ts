import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { sendCreditsLowEmail } from '@/lib/email'
import { generateContent } from '@/lib/ai/generate'
import { getAllTools } from '@/lib/tools/registry'
import { getCreditCost } from '@/lib/credits/config'
import { readVideoMeta } from '@/lib/tools/video-url'
import { checkAndDeductCredits } from '@/lib/credits/service'
import { getModelForPlan } from '@/lib/ai/generate'

const VALID_LOCALES = ['en', 'es'] as const
const MAX_BODY_SIZE = 10_000
const MAX_FIELD_LENGTH = 2_000

// In-memory rate limiting: max 20 requests per user per minute
const rateLimitMap = new Map<string, { count: number; resetAt: number }>()
const RATE_LIMIT_MAX = 20
const RATE_LIMIT_WINDOW_MS = 60_000

function checkRateLimit(userId: string): { allowed: boolean; retryAfter?: number } {
    const now = Date.now()
    const entry = rateLimitMap.get(userId)
    if (!entry || now >= entry.resetAt) {
        rateLimitMap.set(userId, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS })
        return { allowed: true }
    }
    if (entry.count >= RATE_LIMIT_MAX) {
        return { allowed: false, retryAfter: Math.ceil((entry.resetAt - now) / 1000) }
    }
    entry.count++
    return { allowed: true }
}

// ── Guest (unauthenticated) usage ─────────────────────────────────────────────
// Tools costing 4 credits get 2 free uses per day per IP, no login required.
// Tracked in-memory; resets at midnight UTC (soft gate, server-restart resets).
const GUEST_DAILY_LIMIT = 2
const GUEST_TOOL_MAX_COST = 4

const guestUsageMap = new Map<string, { count: number }>()

function checkGuestLimit(ip: string): { allowed: boolean; remaining: number } {
    // Key includes the UTC day so it auto-resets each day
    const dayKey = Math.floor(Date.now() / 86_400_000)
    const key = `${ip}:${dayKey}`
    const entry = guestUsageMap.get(key)
    if (!entry) {
        guestUsageMap.set(key, { count: 1 })
        return { allowed: true, remaining: GUEST_DAILY_LIMIT - 1 }
    }
    if (entry.count >= GUEST_DAILY_LIMIT) {
        return { allowed: false, remaining: 0 }
    }
    entry.count++
    return { allowed: true, remaining: GUEST_DAILY_LIMIT - entry.count }
}

// Failed generations must not consume the guest's daily use
function refundGuestUse(ip: string): void {
    const dayKey = Math.floor(Date.now() / 86_400_000)
    const entry = guestUsageMap.get(`${ip}:${dayKey}`)
    if (entry && entry.count > 0) entry.count--
}
// ─────────────────────────────────────────────────────────────────────────────

export async function POST(request: NextRequest) {
    try {
        // CSRF protection - Ensure production and localhost are allowed
        const origin = request.headers.get('origin')
        const allowedOrigins = [
            process.env.NEXT_PUBLIC_APP_URL,
            'http://localhost:3000',
            'https://www.viralhighlight.com',
            'https://www.viralhighlight.com',
        ].filter(Boolean)

        if (origin && allowedOrigins.length > 0 && !allowedOrigins.includes(origin)) {
            console.warn(`[CSRF] Blocked request from unauthorized origin: ${origin}`)
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
        }

        // Parse body early (needed to inspect toolSlug before auth decision)
        const rawBody = await request.text()
        if (rawBody.length > MAX_BODY_SIZE) {
            return NextResponse.json({ error: 'Request body too large' }, { status: 413 })
        }
        let body: any
        try {
            body = JSON.parse(rawBody)
        } catch {
            return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
        }

        const { toolSlug, input, locale = 'en' } = body

        // Input validation (shared between guest and authenticated paths)
        if (!toolSlug || !input) {
            return NextResponse.json({ error: 'Missing toolSlug or input' }, { status: 400 })
        }
        if (!VALID_LOCALES.includes(locale)) {
            return NextResponse.json({ error: 'Invalid locale' }, { status: 400 })
        }
        if (!/^[a-z0-9-]+$/.test(toolSlug)) {
            return NextResponse.json({ error: 'Invalid tool slug' }, { status: 400 })
        }
        if (typeof input === 'object' && input !== null) {
            for (const [key, value] of Object.entries(input)) {
                if (typeof value === 'string' && value.length > MAX_FIELD_LENGTH) {
                    return NextResponse.json(
                        { error: `Field '${key}' exceeds maximum length of ${MAX_FIELD_LENGTH} characters` },
                        { status: 400 }
                    )
                }
            }
        }

        // Video analyzer: the link must be a readable public video, checked before any quota or credit is spent
        let generationInput = input
        if (toolSlug === 'viral-video-analyzer') {
            const videoMeta = await readVideoMeta(typeof input.video_url === 'string' ? input.video_url.trim() : '')
            if (!videoMeta) {
                return NextResponse.json(
                    {
                        error: 'invalid_video_url',
                        message: locale === 'es'
                            ? 'No pudimos leer ese vídeo. Usa un enlace público de TikTok o YouTube (Instagram aún no está soportado).'
                            : "We couldn't read that video. Use a public TikTok or YouTube link (Instagram isn't supported yet).",
                    },
                    { status: 400 }
                )
            }
            generationInput = { ...input, video_title: videoMeta.title, video_author: videoMeta.author }
        }

        // Auth check — guests allowed only for cheap (≤4-credit) tools
        const session = await getServerSession(authOptions)
        const creditCost = getCreditCost(toolSlug)
        const isGuestAllowedTool = creditCost <= GUEST_TOOL_MAX_COST

        if (!session?.user?.id) {
            if (!isGuestAllowedTool) {
                return NextResponse.json(
                    { error: 'auth_required', message: 'Please sign in to use this tool.' },
                    { status: 401 }
                )
            }

            // Guest path: check daily IP limit
            const ip =
                request.headers.get('x-forwarded-for')?.split(',')[0].trim() ??
                request.headers.get('x-real-ip') ??
                'unknown'

            const guestCheck = checkGuestLimit(ip)
            if (!guestCheck.allowed) {
                return NextResponse.json(
                    {
                        error: 'guest_limit_reached',
                        message:
                            locale === 'es'
                                ? 'Has alcanzado el límite de 2 usos gratuitos al día. Regístrate gratis para obtener 50 créditos mensuales.'
                                : 'You have reached the 2 free daily uses limit. Sign up for free to get 50 monthly credits.',
                        remaining: 0,
                    },
                    { status: 429 }
                )
            }

            // Guest: generate without credit deduction
            const allTools = await getAllTools()
            if (!allTools[toolSlug]) {
                return NextResponse.json({ error: 'Tool not found' }, { status: 404 })
            }

            const guestResult = await generateContent({ toolSlug, input: generationInput, locale, userPlan: 'free' })
            if (guestResult.error) {
                console.error('Guest Generation Error:', guestResult.error)
                refundGuestUse(ip)
                return NextResponse.json({ error: guestResult.error }, { status: 500 })
            }

            console.log(`[Guest] tool=${toolSlug} ip=${ip} remaining=${guestCheck.remaining}`)
            return NextResponse.json(
                { items: guestResult.items, remaining: guestCheck.remaining, guest: true },
                { headers: { 'X-Guest-Uses-Remaining': String(guestCheck.remaining) } }
            )
        }

        // ── Authenticated path ────────────────────────────────────────────────
        const userId = session.user.id
        const userPlan = (session.user.plan ?? 'free') as 'free' | 'pro'

        // Rate limiting: 20 requests per minute per user
        const rateCheck = checkRateLimit(userId)
        if (!rateCheck.allowed) {
            return NextResponse.json(
                { error: 'rate_limit', message: 'Too many requests. Please wait a moment.' },
                { status: 429, headers: { 'Retry-After': String(rateCheck.retryAfter) } }
            )
        }

        console.log(`Generating content for tool: ${toolSlug}, userId: ${userId}, plan: ${userPlan}`)

        const allTools = await getAllTools()
        if (!allTools[toolSlug]) {
            return NextResponse.json({ error: 'Tool not found' }, { status: 404 })
        }

        // Credit check & deduct (atomic)
        const modelToUse = getModelForPlan(userPlan)

        const { ok: creditsOk, remaining } = await checkAndDeductCredits(userId, creditCost, toolSlug, modelToUse)

        if (!creditsOk) {
            const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.viralhighlight.com'
            return NextResponse.json(
                {
                    error: 'insufficient_credits',
                    message: 'You have run out of credits. Upgrade to Pro for more.',
                    remaining,
                    upgradeUrl: `${appUrl}/${locale}/pricing?utm_source=credits_exhausted`,
                },
                { status: 429 }
            )
        }

        // Enrich context with real viral data from DB — differentiates from generic AI tools
        let liveContext: string | undefined
        const niche = (input as any).niche || (input as any).topic
        const { sql } = await import('@/lib/db')

        if (toolSlug === 'viral-trend-detector') {
            // Trend detector: recent globally viral content
            const rows = niche
                ? await sql`
                    SELECT caption, viral_score, platform, views, hashtags
                    FROM viral_videos
                    WHERE viral_score >= 60
                      AND analyzed_at > NOW() - INTERVAL '7 days'
                      AND (niche = ${niche} OR caption ILIKE ${'%' + niche + '%'} OR hashtags::text ILIKE ${'%' + niche + '%'})
                    ORDER BY viral_score DESC
                    LIMIT 20
                `.catch(() => [])
                : await sql`
                    SELECT caption, viral_score, platform, views, hashtags
                    FROM viral_videos
                    WHERE viral_score >= 60
                      AND analyzed_at > NOW() - INTERVAL '7 days'
                    ORDER BY viral_score DESC
                    LIMIT 20
                `.catch(() => [])

            const recentViral = rows as any[]
            if (recentViral.length >= 5) {
                liveContext =
                    `REAL VIRAL DATA FROM LAST 7 DAYS (${recentViral.length} posts):\n` +
                    recentViral
                        .map(
                            v =>
                                `[${v.platform.toUpperCase()}] score:${v.viral_score} views:${v.views} hashtags:${(v.hashtags ?? []).slice(0, 5).join(' ')} caption:"${(v.caption ?? '').slice(0, 120)}"`
                        )
                        .join('\n')
            }
        } else {
            // All other tools: pull top viral hooks/captions this user's analyzed accounts produced
            const rows = niche
                ? await sql`
                    SELECT vv.caption, vv.viral_score, vv.platform, vv.hashtags
                    FROM viral_videos vv
                    INNER JOIN tracked_accounts ta ON ta.platform = vv.platform AND ta.username = vv.username
                    WHERE ta.user_id = ${userId}
                      AND vv.viral_score >= 50
                      AND (vv.caption ILIKE ${'%' + niche + '%'} OR vv.hashtags::text ILIKE ${'%' + niche + '%'})
                    ORDER BY vv.viral_score DESC
                    LIMIT 10
                `.catch(() => [])
                : await sql`
                    SELECT vv.caption, vv.viral_score, vv.platform, vv.hashtags
                    FROM viral_videos vv
                    INNER JOIN tracked_accounts ta ON ta.platform = vv.platform AND ta.username = vv.username
                    WHERE ta.user_id = ${userId}
                      AND vv.viral_score >= 50
                    ORDER BY vv.viral_score DESC
                    LIMIT 10
                `.catch(() => [])

            const userViral = rows as any[]
            if (userViral.length >= 3) {
                liveContext =
                    `TOP VIRAL POSTS FROM ACCOUNTS YOU ANALYZED (use as style/pattern reference):\n` +
                    userViral
                        .map(
                            v =>
                                `[${v.platform.toUpperCase()}] score:${v.viral_score} hashtags:${(v.hashtags ?? []).slice(0, 5).join(' ')} caption:"${(v.caption ?? '').slice(0, 150)}"`
                        )
                        .join('\n')
            }
        }

        // Generate content
        const result = await generateContent({ toolSlug, input: generationInput, locale, userPlan, liveContext })

        if (result.error) {
            console.error('Generation Result Error:', result.error)
            // Refund credits on AI error — fire-and-forget so a DB failure doesn't swallow the original error
            import('@/lib/db')
                .then(
                    ({ sql }) =>
                        sql`UPDATE users SET credits_remaining = credits_remaining + ${creditCost}, credits_used = credits_used - ${creditCost} WHERE id = ${userId}`
                )
                .catch((err: unknown) => console.error('[Refund] Credit refund failed for user', userId, err))
            return NextResponse.json({ error: result.error }, { status: 500 })
        }

        // Save to generation history — awaited so the user's history is always consistent
        await sql`
            INSERT INTO generation_history (user_id, tool_slug, input_data, results, locale, credits_used)
            VALUES (${userId}, ${toolSlug}, ${JSON.stringify(input)}, ${result.items}, ${locale}, ${creditCost})
        `.catch((err: unknown) => console.error('[History] Save failed:', err))

        // Notify user when credits drop to 5 or below (fire-and-forget)
        if (remaining !== undefined && remaining <= 5 && session.user.email) {
            sendCreditsLowEmail(session.user.email, session.user.name ?? '', remaining).catch((err: unknown) =>
                console.error('[Credits] Low-credit email failed:', err)
            )
        }

        return NextResponse.json(
            { items: result.items, remaining },
            { headers: { 'X-Credits-Remaining': String(remaining) } }
        )
    } catch (error: any) {
        console.error('API Error in /api/tools/generate:', error)
        return NextResponse.json(
            {
                error: 'Internal server error',
                message: 'An unexpected error occurred. Please try again later.',
            },
            { status: 500 }
        )
    }
}
