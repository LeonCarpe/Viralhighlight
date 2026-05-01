import pg from 'pg'
import { Resend } from 'resend'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const { Pool } = pg
const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const resend = new Resend(process.env.RESEND_API_KEY)
const FROM = 'ViralHighlight <info@viralhighlight.com>'

const emailCopy = {
  en: {
    subject: 'We apologize for the service interruption — 50 bonus credits for you',
    greeting: (name) => `Hi ${name},`,
    body: `We sincerely apologize for the recent production issue that affected your experience with ViralHighlight.

We take this very seriously and have identified and fixed the root cause. Your account is now fully operational.

As a token of our appreciation for your patience and understanding, we're crediting your account with 50 bonus AI credits this month — on us.

Thank you for being part of the ViralHighlight community.`,
    closing: 'The ViralHighlight Team',
  },
  es: {
    subject: 'Disculpas por la interrupción del servicio — 50 créditos bonus para ti',
    greeting: (name) => `Hola ${name},`,
    body: `Te presentamos nuestras más sinceras disculpas por el reciente incidente de producción que afectó tu experiencia con ViralHighlight.

Tomamos esto muy en serio y ya hemos identificado y corregido la causa raíz. Tu cuenta ya está completamente operativa.

Como muestra de nuestro agradecimiento por tu paciencia y comprensión, estamos acreditando tu cuenta con 50 créditos de IA bonus este mes — por nuestra cuenta.

Gracias por ser parte de la comunidad de ViralHighlight.`,
    closing: 'El Equipo de ViralHighlight',
  },
}

async function sendApologyEmails() {
  console.log('🚀 Starting apology email campaign...\n')

  try {
    // Get all users
    const result = await pool.query('SELECT id, email, name, locale FROM users ORDER BY created_at DESC')
    const users = result.rows

    if (!users || users.length === 0) {
      console.error('❌ No users found')
      return
    }

    console.log(`📧 Found ${users.length} users\n`)

    let emailsSent = 0
    let creditUpdates = 0
    const errors = []

    // Send emails and update credits
    for (const user of users) {
      try {
        const locale = (user.locale || 'en')
        const copy = emailCopy[locale] || emailCopy.en
        const name = user.name || user.email.split('@')[0]

        console.log(`📤 Sending to ${user.email}...`)

        // Send email
        await resend.emails.send({
          from: FROM,
          to: user.email,
          subject: copy.subject,
          html: `
            <!DOCTYPE html>
            <html>
              <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; line-height: 1.6; color: #333;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                  <h2>${copy.greeting(name)}</h2>
                  ${copy.body.split('\n\n').map(p => `<p>${p}</p>`).join('')}
                  <p>Best regards,<br><strong>${copy.closing}</strong></p>
                  <hr style="margin-top: 40px; border: none; border-top: 1px solid #e0e0e0;">
                  <p style="font-size: 12px; color: #666;">ViralHighlight — AI Tools for Social Media Creators</p>
                </div>
              </body>
            </html>
          `,
        })

        emailsSent++
        console.log(`✅ Email sent`)

        // Update credits
        await pool.query(
          'UPDATE users SET credits_remaining = credits_remaining + 50, updated_at = NOW() WHERE id = $1',
          [user.id]
        )

        creditUpdates++
        console.log(`💳 Credits updated (+50)\n`)
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error)
        errors.push(`${user.email}: ${msg}`)
        console.error(`❌ Error: ${msg}\n`)
      }
    }

    console.log('\n' + '='.repeat(60))
    console.log('📊 SUMMARY')
    console.log('='.repeat(60))
    console.log(`✅ Total users: ${users.length}`)
    console.log(`✅ Emails sent: ${emailsSent}`)
    console.log(`✅ Credits updated: ${creditUpdates}`)
    if (errors.length > 0) {
      console.log(`⚠️  Errors: ${errors.length}`)
      errors.forEach(e => console.log(`   - ${e}`))
    }
    console.log('='.repeat(60) + '\n')

    await pool.end()
    process.exit(0)
  } catch (error) {
    console.error('❌ Fatal error:', error instanceof Error ? error.message : String(error))
    await pool.end()
    process.exit(1)
  }
}

sendApologyEmails()
