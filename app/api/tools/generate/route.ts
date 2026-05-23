import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { sendCreditsLowEmail } from '@/lib/email'
import { generateContent } from '@/lib/ai/generate'
import { getAllTools } from '@/lib/tools/registry'
import { getCreditCost } from '@/lib/credits/config'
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

        // Auth check
        const session = await getServerSession(authOptions)
        if (!session?.user?.id) {
            return NextResponse.json(
                { error: 'auth_required', message: 'Please sign in to use this tool.' },
                { status: 401 }
            )
        }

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

        const body = await request.json()
        const bodyStr = JSON.stringify(body)
        if (bodyStr.length > MAX_BODY_SIZE) {
            return NextResponse.json({ error: 'Request body too large' }, { status: 413 })
        }

        const { toolSlug, input, locale = 'en' } = body
        console.log(`Generating content for tool: ${toolSlug}, userId: ${userId}, plan: ${userPlan}`)

        if (!toolSlug || !input) {
            console.warn('Missing toolSlug or input in request')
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

        const allTools = await getAllTools()
        if (!allTools[toolSlug]) {
            return NextResponse.json({ error: 'Tool not found' }, { status: 404 })
        }

        // Credit check & deduct (atomic)
        const creditCost = getCreditCost(toolSlug)
        const modelToUse = getModelForPlan(userPlan)

        const { ok: creditsOk, remaining } = await checkAndDeductCredits(
            userId,
            creditCost,
            toolSlug,
            modelToUse
        )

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
                liveContext = `REAL VIRAL DATA FROM LAST 7 DAYS (${recentViral.length} posts):\n` +
                    recentViral.map(v =>
                        `[${v.platform.toUpperCase()}] score:${v.viral_score} views:${v.views} hashtags:${(v.hashtags ?? []).slice(0, 5).join(' ')} caption:"${(v.caption ?? '').slice(0, 120)}"`
                    ).join('\n')
            }
        } else {
            const HOOK_TOOL_SLUGS = new Set([
                'hook-generator', 'tiktok-hook-generator', 'youtube-shorts-hook-generator',
            ])
            const CONTENT_TOOL_SLUGS = new Set([
                'hook-generator', 'video-ideas', 'script-generator', 'viral-trend-detector',
                'caption-generator', 'tiktok-video-ideas', 'youtube-shorts-video-ideas',
            ])

            const contextParts: string[] = []

            // User's tracked accounts — with viral_analysis JOIN for deep hook data
            const userRows = niche
                ? await sql`
                    SELECT vv.caption, vv.viral_score, vv.platform, vv.hashtags,
                           va.hook_text, va.hook_type, va.hook_strength_score,
                           va.viral_elements, va.replication_steps
                    FROM viral_videos vv
                    INNER JOIN tracked_accounts ta ON ta.platform = vv.platform AND ta.username = vv.username
                    LEFT JOIN viral_analysis va ON va.video_id = vv.id
                    WHERE ta.user_id = ${userId}
                      AND vv.viral_score >= 50
                      AND (vv.caption ILIKE ${'%' + niche + '%'} OR vv.hashtags::text ILIKE ${'%' + niche + '%'})
                    ORDER BY vv.viral_score DESC
                    LIMIT 10
                `.catch(() => [])
                : await sql`
                    SELECT vv.caption, vv.viral_score, vv.platform, vv.hashtags,
                           va.hook_text, va.hook_type, va.hook_strength_score,
                           va.viral_elements, va.replication_steps
                    FROM viral_videos vv
                    INNER JOIN tracked_accounts ta ON ta.platform = vv.platform AND ta.username = vv.username
                    LEFT JOIN viral_analysis va ON va.video_id = vv.id
                    WHERE ta.user_id = ${userId}
                      AND vv.viral_score >= 50
                    ORDER BY vv.viral_score DESC
                    LIMIT 10
                `.catch(() => [])

            const userViral = userRows as any[]
            if (userViral.length >= 3) {
                contextParts.push(
                    `TOP VIRAL POSTS FROM ACCOUNTS YOU ANALYZED (match this style/pattern):\n` +
                    userViral.map(v => {
                        let line = `[${v.platform.toUpperCase()}] score:${v.viral_score} caption:"${(v.caption ?? '').slice(0, 120)}"`
                        if (v.hook_text) line += `\n  Hook: "${v.hook_text}" (type:${v.hook_type} strength:${v.hook_strength_score})`
                        if (v.viral_elements?.length) line += `\n  Viral elements: ${(v.viral_elements as string[]).join(', ')}`
                        return line
                    }).join('\n')
                )
            }

            // Viral hooks DB — niche-specific high-strength hooks (hook tools only)
            if (HOOK_TOOL_SLUGS.has(toolSlug) && niche) {
                const hookRows = await sql`
                    SELECT hook_text, hook_type, strength_score, views_when_detected
                    FROM viral_hooks
                    WHERE strength_score >= 70
                      AND (niche ILIKE ${'%' + niche + '%'} OR niche IS NULL)
                    ORDER BY strength_score DESC
                    LIMIT 5
                `.catch(() => [])
                const hooks = hookRows as any[]
                if (hooks.length > 0) {
                    contextParts.push(
                        `HIGH-STRENGTH VIRAL HOOKS FROM DB (study the pattern, create a fresh variation):\n` +
                        hooks.map(h => `- [${h.hook_type}] strength:${h.strength_score} "${h.hook_text}"`).join('\n')
                    )
                }
            }

            // Viral patterns — rising/stable trends (content tools only)
            if (CONTENT_TOOL_SLUGS.has(toolSlug)) {
                const patternRows = await sql`
                    SELECT name, hook_framework, why_it_works, example_hooks, avg_engagement_rate, trend_direction
                    FROM viral_patterns
                    WHERE trend_direction IN ('rising', 'stable')
                      AND sample_count >= 3
                    ORDER BY avg_engagement_rate DESC
                    LIMIT 3
                `.catch(() => [])
                const patterns = patternRows as any[]
                if (patterns.length > 0) {
                    contextParts.push(
                        `RISING VIRAL PATTERNS (prioritize these formats):\n` +
                        patterns.map(p => `- ${p.name} [${p.trend_direction}] engRate:${p.avg_engagement_rate} framework:${p.hook_framework}\n  Why: ${p.why_it_works}\n  Examples: ${(p.example_hooks ?? []).slice(0, 2).join(' | ')}`).join('\n')
                    )
                }
            }

            if (contextParts.length > 0) {
                liveContext = contextParts.join('\n\n')
            }
        }

        // Generate content
        const result = await generateContent({ toolSlug, input, locale, userPlan, liveContext, userId })

        if (result.error) {
            console.error('Generation Result Error:', result.error)
            // Refund credits on AI error — fire-and-forget so a DB failure doesn't swallow the original error
            import('@/lib/db').then(({ sql }) =>
                sql`UPDATE users SET credits_remaining = credits_remaining + ${creditCost}, credits_used = credits_used - ${creditCost} WHERE id = ${userId}`
            ).catch((err: unknown) => console.error('[Refund] Credit refund failed for user', userId, err))
            return NextResponse.json({ error: result.error }, { status: 500 })
        }

        // Save to generation history and capture id for feedback tracking
        const inserted = await sql`
            INSERT INTO generation_history (user_id, tool_slug, input_data, results, locale, credits_used)
            VALUES (${userId}, ${toolSlug}, ${JSON.stringify(input)}, ${result.items}, ${locale}, ${creditCost})
            RETURNING id
        `.catch((err: unknown) => { console.error('[History] Save failed:', err); return [] })
        const generationId = (inserted as any[])[0]?.id?.toString() ?? null

        // Notify user when credits drop to 5 or below (fire-and-forget)
        if (remaining !== undefined && remaining <= 5 && session.user.email) {
            sendCreditsLowEmail(session.user.email, session.user.name ?? '', remaining)
                .catch((err: unknown) => console.error('[Credits] Low-credit email failed:', err))
        }

        return NextResponse.json(
            { items: result.items, remaining, generationId },
            { headers: { 'X-Credits-Remaining': String(remaining) } }
        )
    } catch (error: any) {
        console.error('API Error in /api/tools/generate:', error)
        return NextResponse.json({
            error: 'Internal server error',
            message: 'An unexpected error occurred. Please try again later.'
        }, { status: 500 })
    }
}
