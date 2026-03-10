import { NextRequest, NextResponse } from 'next/server'
import { generateContent } from '@/lib/ai/generate'
import { getAllTools } from '@/lib/tools/registry'

const VALID_LOCALES = ['en', 'es'] as const
const MAX_BODY_SIZE = 10_000
const MAX_FIELD_LENGTH = 2_000

// In-memory rate limiter — use Redis/Upstash in production for multi-instance support
const rateLimitMap = new Map<string, { count: number; resetAt: number }>()

function getClientIp(request: NextRequest): string {
    return (
        request.headers.get('x-real-ip') ||
        request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
        'unknown'
    )
}

function getRateLimit(ip: string): { allowed: boolean; remaining: number } {
    const now = Date.now()
    const limit = rateLimitMap.get(ip)
    const DAILY_LIMIT = 5
    const RESET_MS = 24 * 60 * 60 * 1000

    // Evict stale entries periodically
    if (rateLimitMap.size > 1000) {
        rateLimitMap.forEach((val, key) => {
            if (now > val.resetAt) rateLimitMap.delete(key)
        })
    }

    if (!limit || now > limit.resetAt) {
        rateLimitMap.set(ip, { count: 1, resetAt: now + RESET_MS })
        return { allowed: true, remaining: DAILY_LIMIT - 1 }
    }

    if (limit.count >= DAILY_LIMIT) {
        return { allowed: false, remaining: 0 }
    }

    limit.count++
    return { allowed: true, remaining: DAILY_LIMIT - limit.count }
}

export async function POST(request: NextRequest) {
    try {
        // Origin check for CSRF protection
        const origin = request.headers.get('origin')
        const allowedOrigins = [
            process.env.NEXT_PUBLIC_APP_URL,
            'http://localhost:3000',
        ].filter(Boolean)
        if (origin && allowedOrigins.length > 0 && !allowedOrigins.includes(origin)) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
        }

        const ip = getClientIp(request)
        const { allowed, remaining } = getRateLimit(ip)

        if (!allowed) {
            return NextResponse.json(
                { error: 'rate_limit', message: 'Daily limit reached. Create a free account for more.' },
                {
                    status: 429,
                    headers: { 'X-RateLimit-Remaining': '0' },
                }
            )
        }

        const body = await request.json()

        // Validate body size
        const bodyStr = JSON.stringify(body)
        if (bodyStr.length > MAX_BODY_SIZE) {
            return NextResponse.json({ error: 'Request body too large' }, { status: 413 })
        }

        const { toolSlug, input, locale = 'en' } = body

        if (!toolSlug || !input) {
            return NextResponse.json({ error: 'Missing toolSlug or input' }, { status: 400 })
        }

        // Validate locale
        if (!VALID_LOCALES.includes(locale)) {
            return NextResponse.json({ error: 'Invalid locale' }, { status: 400 })
        }

        // Validate toolSlug format (alphanumeric + hyphens only)
        if (!/^[a-z0-9-]+$/.test(toolSlug)) {
            return NextResponse.json({ error: 'Invalid tool slug' }, { status: 400 })
        }

        // Validate individual input field lengths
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

        const result = await generateContent({ toolSlug, input, locale })

        if (result.error) {
            return NextResponse.json({ error: result.error }, { status: 500 })
        }

        return NextResponse.json(
            { items: result.items, remaining },
            { headers: { 'X-RateLimit-Remaining': String(remaining) } }
        )
    } catch (error) {
        console.error('API Error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
