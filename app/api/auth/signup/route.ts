import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { sql } from '@/lib/db'
import { z } from 'zod'
import { sendWelcomeEmail } from '@/lib/email'
import { DEFAULT_LOCALE, LOCALES } from '@/lib/i18n/locales'
import { getServerTranslator } from '@/lib/i18n/messages'
import { consumeRateLimit, getClientIp } from '@/lib/rate-limit'

const SIGNUP_MAX_PER_IP = 5
const SIGNUP_WINDOW_MS = 60 * 60 * 1000

const schema = z.object({
    email: z.string().trim().toLowerCase().email(),
    password: z.string().min(8),
    name: z.string().min(1).max(100),
    locale: z.enum(LOCALES).default(DEFAULT_LOCALE),
})

export async function POST(request: NextRequest) {
    const limit = consumeRateLimit(`signup:${getClientIp(request)}`, SIGNUP_MAX_PER_IP, SIGNUP_WINDOW_MS)
    if (!limit.allowed) {
        return NextResponse.json(
            { error: 'rate_limit' },
            { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } }
        )
    }

    const body = await request.json().catch(() => null)
    const requestedLocale = LOCALES.find(l => l === body?.locale) ?? DEFAULT_LOCALE
    if (!body) {
        const tAuth = await getServerTranslator(requestedLocale, 'auth')
        return NextResponse.json({ error: tAuth('invalid_json') }, { status: 400 })
    }

    const parsed = schema.safeParse(body)
    if (!parsed.success) {
        const tAuth = await getServerTranslator(requestedLocale, 'auth')
        return NextResponse.json({ error: tAuth('invalid_input') }, { status: 422 })
    }

    const { email, password, name, locale } = parsed.data

    const existing = await sql`SELECT id FROM users WHERE LOWER(email) = ${email} LIMIT 1`
    if (existing.length > 0) {
        const t = await getServerTranslator(locale, 'api_errors')
        return NextResponse.json({ error: t('email_in_use') }, { status: 409 })
    }

    const passwordHash = await bcrypt.hash(password, 12)

    await sql`
        INSERT INTO users (email, name, password_hash, plan, locale)
        VALUES (${email}, ${name}, ${passwordHash}, 'free', ${locale})
    `

    sendWelcomeEmail(email, name, locale).catch(err =>
        console.error('[signup] Failed to send welcome email:', err)
    )

    return NextResponse.json({ success: true }, { status: 201 })
}
