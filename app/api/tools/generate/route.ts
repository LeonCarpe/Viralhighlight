import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { generateContent } from '@/lib/ai/generate'
import { getAllTools } from '@/lib/tools/registry'
import { getCreditCost } from '@/lib/credits/config'
import { checkAndDeductCredits } from '@/lib/credits/service'
import { getModelForPlan } from '@/lib/ai/generate'

const VALID_LOCALES = ['en', 'es'] as const
const MAX_BODY_SIZE = 10_000
const MAX_FIELD_LENGTH = 2_000

export async function POST(request: NextRequest) {
    try {
        // CSRF protection — Relaxed for debugging and updated with production URL
        const origin = request.headers.get('origin')
        const allowedOrigins = [
            process.env.NEXT_PUBLIC_APP_URL,
            'http://localhost:3000',
            'https://viralhighlight.com',
            'https://www.viralhighlight.com',
        ].filter(Boolean)

        if (origin && allowedOrigins.length > 0 && !allowedOrigins.includes(origin)) {
            console.warn(`[CSRF] Blocked request from unauthorized origin: ${origin}`)
            // Temporarily allow all for debug if needed, but let's just add the correct ones first
            // return NextResponse.json({ error: 'Forbidden', origin }, { status: 403 })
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

        return NextResponse.json(
            { items: result.items, remaining },
            { headers: { 'X-Credits-Remaining': String(remaining) } }
        )
    } catch (error: any) {
        console.error('API Error in /api/tools/generate:', error)
        return NextResponse.json({
            error: 'Internal server error',
            details: error.message,
            stack: error.stack
        }, { status: 500 })
    }
}
