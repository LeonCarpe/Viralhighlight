import { neon } from '@neondatabase/serverless'
import { Resend } from 'resend'
import { NextResponse } from 'next/server'


const FROM = 'ViralHighlight <info@viralhighlight.com>'

const emailCopy = {
  en: {
    subject: 'We apologize for the service interruption — 50 bonus credits for you',
    greeting: (name: string) => `Hi ${name},`,
    body: `We sincerely apologize for the recent production issue that affected your experience with ViralHighlight.

We take this very seriously and have identified and fixed the root cause. Your account is now fully operational.

As a token of our appreciation for your patience and understanding, we're crediting your account with 50 bonus AI credits this month — on us.

Thank you for being part of the ViralHighlight community.`,
    closing: 'The ViralHighlight Team',
  },
  es: {
    subject: 'Disculpas por la interrupción del servicio — 50 créditos bonus para ti',
    greeting: (name: string) => `Hola ${name},`,
    body: `Te presentamos nuestras más sinceras disculpas por el reciente incidente de producción que afectó tu experiencia con ViralHighlight.

Tomamos esto muy en serio y ya hemos identificado y corregido la causa raíz. Tu cuenta ya está completamente operativa.

Como muestra de nuestro agradecimiento por tu paciencia y comprensión, estamos acreditando tu cuenta con 50 créditos de IA bonus este mes — por nuestra cuenta.

Gracias por ser parte de la comunidad de ViralHighlight.`,
    closing: 'El Equipo de ViralHighlight',
  },
}

export async function POST(req: Request) {
  const authHeader = req.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.ADMIN_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const sql = neon(process.env.DATABASE_URL!)
  const resend = new Resend(process.env.RESEND_API_KEY)

  try {
    // Get all users
    const users = await sql`SELECT id, email, name, locale FROM users ORDER BY created_at DESC`

    if (!users || users.length === 0) {
      return NextResponse.json({ error: 'No users found' }, { status: 404 })
    }

    let emailsSent = 0
    let creditUpdates = 0
    const errors: string[] = []

    // Send emails and update credits
    for (const user of users) {
      try {
        const locale = (user.locale || 'en') as 'en' | 'es'
        const copy = emailCopy[locale] || emailCopy.en
        const name = user.name || user.email.split('@')[0]

        // Send email
        await resend.emails.send({
          from: FROM,
          to: user.email,
          subject: copy.subject,
          html: `
            <p>${copy.greeting(name)}</p>
            <p>${copy.body.split('\n\n').join('</p><p>')}</p>
            <p>Best regards,<br>${copy.closing}</p>
          `,
        })

        emailsSent++

        // Update credits: add 50 to credits_remaining
        await sql`
          UPDATE users
          SET credits_remaining = credits_remaining + 50, updated_at = NOW()
          WHERE id = ${user.id}
        `

        creditUpdates++
      } catch (error) {
        errors.push(`User ${user.email}: ${error instanceof Error ? error.message : String(error)}`)
      }
    }

    return NextResponse.json({
      success: true,
      totalUsers: users.length,
      emailsSent,
      creditUpdates,
      errors: errors.length > 0 ? errors : undefined,
    })
  } catch (error) {
    console.error('Apology email error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
