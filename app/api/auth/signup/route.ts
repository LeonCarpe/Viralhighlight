import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { sql } from '@/lib/db'
import { z } from 'zod'
import { sendWelcomeEmail } from '@/lib/email'

const schema = z.object({
    email: z.string().email(),
    password: z.string().min(8),
    name: z.string().min(1).max(100),
    locale: z.enum(['en', 'es']).default('en'),
})

export async function POST(request: NextRequest) {
    const body = await request.json().catch(() => null)
    if (!body) return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })

    const parsed = schema.safeParse(body)
    if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 })
    }

    const { email, password, name, locale } = parsed.data

    const existing = await sql`SELECT id FROM users WHERE email = ${email} LIMIT 1`
    if (existing.length > 0) {
        return NextResponse.json({ error: 'Email already in use' }, { status: 409 })
    }

    const passwordHash = await bcrypt.hash(password, 12)

    await sql`
        INSERT INTO users (email, name, password_hash, plan, locale)
        VALUES (${email}, ${name}, ${passwordHash}, 'free', ${locale})
    `

    sendWelcomeEmail({ to: email, name, locale }).catch(err =>
        console.error('[signup] Failed to send welcome email:', err)
    )

    return NextResponse.json({ success: true }, { status: 201 })
}
