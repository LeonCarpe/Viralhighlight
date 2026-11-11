import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { sendCreditsLowEmail } from '@/lib/email'
import { generateContent } from '@/lib/ai/generate'
import { getAllTools } from '@/lib/tools/registry'
import { getCreditCost } from '@/lib/credits/config'
import { prepareToolInput } from '@/lib/tools/source-check'
import { checkAndDeductCredits, refundCredits } from '@/lib/credits/service'
import { getModelForPlan } from '@/lib/ai/generate'
import { DEFAULT_LOCALE, isLocale, type Locale } from '@/lib/i18n/locales'
import { getServerTranslator } from '@/lib/i18n/messages'
import { sql } from '@/lib/db'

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

// Request dedup: remembers recent request IDs per user (in-memory, per instance)
const seenRequests = new Map<string, number>()
const DEDUP_WINDOW_MS = 30_000

function isDuplicateRequest(key: string): boolean {
    const now = Date.now()
    for (const [k, expiresAt] of seenRequests) if (expiresAt <= now) seenRequests.delete(k)
    if (seenRequests.has(key)) return true
    seenRequests.set(key, now + DEDUP_WINDOW_MS)
    return false
}

// ── Guest (unauthenticated) usage ─────────────────────────────────────────────
// Tools costing 4 credits get 1 free use lifetime per IP, no login required.
// Tracked in DB table `guest_usage` — persistent across restarts.
const GUEST_TOOL_MAX_COST = 4

async function checkGuestLimit(ip: string): Promise<{ allowed: boolean }> {
    try {
        const existing = await sql`
            SELECT used FROM guest_usage WHERE ip = ${ip} LIMIT 1
        `

        if (existing.length === 0) {
            // First time — mark as used
            try {
                await sql`
                    INSERT INTO guest_usage (ip, used) VALUES (${ip}, true)
                `
            } catch (insertError) {
                console.error(`[Guest] Failed to insert usage for IP ${ip}:`, insertError)
                // Don't block user on insert failure, but they won't be tracked
            }
            return { allowed: true }
        }

        // IP already used lifetime allowance
        console.log(`[Guest] IP ${ip} already used lifetime allowance`)
        return { allowed: false }
    } catch (selectError) {
        console.error(`[Guest] DB error checking limit for IP ${ip}:`, selectError)
        // Deny to be safe: if we can't verify the limit, assume it's been used
        return { allowed: false }
    }
}
// ─────────────────────────────────────────────────────────────────────────────

export async function POST(request: NextRequest) {
    let requestLocale: Locale = DEFAULT_LOCALE
    const startTime = Date.now()
    try {
        // CSRF protection - Ensure production and localhost are allowed
        const origin = request.headers.get('origin')
        const allowedOrigins = [
            process.env.NEXT_PUBLIC_APP_URL,
            'http://localhost:3000',
            'https://viralhighlight.com',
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

        if (typeof body !== 'object' || body === null || Array.isArray(body)) {
            return NextResponse.json({ error: 'Invalid body' }, { status: 400 })
        }
        const { toolSlug, input, locale = 'en', requestId } = body

        // Input validation (shared between guest and authenticated paths)
        if (typeof toolSlug !== 'string' || !toolSlug || !input) {
            return NextResponse.json({ error: 'Missing toolSlug or input' }, { status: 400 })
        }
        if (typeof input !== 'object' || Array.isArray(input)) {
            return NextResponse.json({ error: 'Input must be an object' }, { status: 400 })
        }
        const hasContent = Object.values(input).some(v => typeof v === 'string' && v.trim().length > 0)
        if (!hasContent) {
            return NextResponse.json({ error: 'Input is blank' }, { status: 400 })
        }
        if (!isLocale(locale)) {
            return NextResponse.json({ error: 'Invalid locale' }, { status: 400 })
        }
        requestLocale = locale
        const t = await getServerTranslator(locale, 'api_errors')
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

        // Source check: analysed accounts and videos must exist before any quota or credit is spent
        const prepared = await prepareToolInput(toolSlug, input, locale)
        if (!prepared.ok) {
            return NextResponse.json({ error: prepared.error, message: prepared.message }, { status: 400 })
        }
        const generationInput = prepared.input

        // Auth check — guests allowed only for cheap (≤4-credit) tools
        const session = await getServerSession(authOptions)
        const creditCost = getCreditCost(toolSlug)
        const isGuestAllowedTool = creditCost <= GUEST_TOOL_MAX_COST

        if (!session?.user?.id) {
            if (!isGuestAllowedTool) {
                return NextResponse.json({ error: 'auth_required', message: t('auth_required') }, { status: 401 })
            }

            // Guest path: check lifetime IP limit
            const ip =
                request.headers.get('x-forwarded-for')?.split(',')[0].trim() ??
                request.headers.get('x-real-ip') ??
                'unknown'

            const guestCheck = await checkGuestLimit(ip)
            if (!guestCheck.allowed) {
                return NextResponse.json(
                    {
                        error: 'guest_limit_reached',
                        message: t('guest_limit_reached'),
                    },
                    { status: 429 }
                )
            }

            // Guest: generate without credit deduction
            const allTools = await getAllTools()
            if (!allTools[toolSlug]) {
                return NextResponse.json({ error: t('tool_not_found') }, { status: 404 })
            }

            const guestResult = await generateContent({ toolSlug, input: generationInput, locale, userPlan: 'free' })
            if (guestResult.error) {
                console.error('Guest Generation Error:', guestResult.error)
                return NextResponse.json({ error: guestResult.error }, { status: 500 })
            }

            console.log(`[Guest] tool=${toolSlug} ip=${ip}`)
            return NextResponse.json(
                { items: guestResult.items, guest: true },
                { headers: { 'X-Guest-Uses-Remaining': '0' } }
            )
        }

        // ── Authenticated path ────────────────────────────────────────────────
        const userId = session.user.id
        const userPlan = (session.user.plan ?? 'free') as 'free' | 'pro'

        // Rate limiting: 20 requests per minute per user
        const rateCheck = checkRateLimit(userId)
        if (!rateCheck.allowed) {
            return NextResponse.json(
                { error: 'rate_limit', message: t('rate_limit') },
                { status: 429, headers: { 'Retry-After': String(rateCheck.retryAfter) } }
            )
        }

        // Dedup: the same requestId from the same user is processed once (double submit / retry)
        if (typeof requestId === 'string' && requestId.length > 0 && requestId.length <= 100) {
            if (isDuplicateRequest(`${userId}:${requestId}`)) {
                return NextResponse.json({ error: 'duplicate_request' }, { status: 409 })
            }
        }

        console.log(`Generating content for tool: ${toolSlug}, userId: ${userId}, plan: ${userPlan}`)

        const allTools = await getAllTools()
        if (!allTools[toolSlug]) {
            return NextResponse.json({ error: t('tool_not_found') }, { status: 404 })
        }

        // Credit check & deduct (atomic)
        const modelToUse = getModelForPlan(userPlan)

        const { ok: creditsOk, remaining } = await checkAndDeductCredits(userId, creditCost, toolSlug, modelToUse)

        if (!creditsOk) {
            const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://viralhighlight.com'
            return NextResponse.json(
                {
                    error: 'insufficient_credits',
                    message: t('insufficient_credits'),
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
        const genStart = Date.now()
        const result = await generateContent({ toolSlug, input: generationInput, locale, userPlan, liveContext })
        const genDuration = Date.now() - genStart
        console.log(`[PERF] tool=${toolSlug} generation=${genDuration}ms total=${Date.now() - startTime}ms`)

        if (result.error) {
            console.error('Generation Result Error:', result.error)
            // Refund credits on AI error — fire-and-forget so a DB failure doesn't swallow the original error
            refundCredits(userId, creditCost).catch((err: unknown) =>
                console.error('[Refund] Credit refund failed for user', userId, err)
            )
            return NextResponse.json({ error: result.error }, { status: 500 })
        }

        // Save to generation history — awaited so the user's history is always consistent
        await sql`
            INSERT INTO generation_history (user_id, tool_slug, input_data, results, locale, credits_used)
            VALUES (${userId}, ${toolSlug}, ${JSON.stringify(input)}, ${result.items}, ${locale}, ${creditCost})
        `.catch((err: unknown) => console.error('[History] Save failed:', err))

        // Notify user when credits drop to 5 or below (fire-and-forget)
        if (remaining !== undefined && remaining <= 5 && session.user.email) {
            sendCreditsLowEmail(session.user.email, session.user.name ?? '', remaining, locale).catch((err: unknown) =>
                console.error('[Credits] Low-credit email failed:', err)
            )
        }

        return NextResponse.json(
            { items: result.items, remaining },
            { headers: { 'X-Credits-Remaining': String(remaining) } }
        )
    } catch (error: any) {
        console.error('API Error in /api/tools/generate:', {
            message: error?.message,
            name: error?.name,
            stack: error?.stack?.split('\n').slice(0, 3).join(' | '),
        })
        const t = await getServerTranslator(requestLocale, 'api_errors')
        return NextResponse.json(
            {
                error: 'Internal server error',
                message: t('unexpected'),
            },
            { status: 500 }
        )
    }
}
