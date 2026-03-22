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
            'https://viralhighlight.com',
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
            return NextResponse.json(
                {
                    error: 'insufficient_credits',
                    message: 'You have run out of credits. Upgrade to Pro for more.',
                    remaining,
                },
                { status: 429 }
            )
        }

        // Generate content
        const result = await generateContent({ toolSlug, input, locale, userPlan })

        if (result.error) {
            console.error('Generation Result Error:', result.error)
            // Refund credits on AI error
            await import('@/lib/db').then(({ sql }) =>
                sql`UPDATE users SET credits_remaining = credits_remaining + ${creditCost}, credits_used = credits_used - ${creditCost} WHERE id = ${userId}`
            )
            return NextResponse.json({ error: result.error }, { status: 500 })
        }

        // Save to generation history (fire-and-forget)
        import('@/lib/db').then(({ sql }) =>
            sql`INSERT INTO generation_history (user_id, tool_slug, input_data, results, locale, credits_used)
                VALUES (${userId}, ${toolSlug}, ${JSON.stringify(input)}, ${result.items}, ${locale}, ${creditCost})`
        ).catch((err: unknown) => console.error('[History] Save failed:', err))

        // Notify user when credits drop to 5 or below (fire-and-forget)
        if (remaining !== undefined && remaining <= 5 && session.user.email) {
            sendCreditsLowEmail(session.user.email, session.user.name ?? '', remaining)
                .catch((err: unknown) => console.error('[Credits] Low-credit email failed:', err))
        }

        return NextResponse.json(
            { items: result.items, remaining },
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
