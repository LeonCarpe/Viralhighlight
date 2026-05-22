import { Resend } from 'resend'

const FROM = 'ViralHighlight <info@viralhighlight.com>'

function getResend() {
    if (!process.env.RESEND_API_KEY) return null
    return new Resend(process.env.RESEND_API_KEY)
}

// ─── Welcome Email ────────────────────────────────────────────────────────────

const welcomeCopy = {
    en: {
        subject: 'Welcome to ViralHighlight 🚀',
        greeting: (name: string) => `Welcome, ${name}! 👋`,
        body: 'Your free account is ready. Start using our AI tools right now — no setup needed.',
        planTitle: 'Your free plan includes:',
        features: [
            '50 AI credits per month',
            'Hook, caption & hashtag generators',
            'Video ideas & title generator',
            'Bio generator & character counter',
            'English & Spanish support',
        ],
        cta: 'Start creating →',
        ctaUrl: 'https://viralhighlight.com/en/tools',
    },
    es: {
        subject: 'Bienvenido a ViralHighlight 🚀',
        greeting: (name: string) => `¡Bienvenido, ${name}! 👋`,
        body: 'Tu cuenta gratuita está lista. Empieza a usar nuestras herramientas de IA ahora mismo — sin configuración.',
        planTitle: 'Tu plan gratuito incluye:',
        features: [
            '50 créditos de IA al mes',
            'Generadores de hooks, captions y hashtags',
            'Generador de ideas y títulos de vídeo',
            'Generador de bio y contador de caracteres',
            'Soporte en inglés y español',
        ],
        cta: 'Empieza a crear →',
        ctaUrl: 'https://viralhighlight.com/es/tools',
    },
}

export async function sendWelcomeEmail(to: string, name: string, locale = 'en') {
    const resend = getResend()
    if (!resend) return

    const copy = welcomeCopy[locale as 'en' | 'es'] ?? welcomeCopy.en

    return resend.emails.send({
        from: FROM,
        to,
        subject: copy.subject,
        html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
</head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.08);">
          <tr>
            <td style="background:linear-gradient(135deg,#00C8E8,#6B3FE4);padding:40px 40px 32px;text-align:center;">
              <h1 style="margin:0;color:#ffffff;font-size:28px;font-weight:800;letter-spacing:-0.5px;">
                Viral<span style="opacity:0.85;">Highlight</span>
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:40px;">
              <h2 style="margin:0 0 12px;color:#0f172a;font-size:22px;font-weight:700;">
                ${copy.greeting(name)}
              </h2>
              <p style="margin:0 0 20px;color:#475569;font-size:15px;line-height:1.6;">
                ${copy.body}
              </p>
              <table cellpadding="0" cellspacing="0" style="background:#f1f5f9;border-radius:12px;padding:20px;margin:0 0 28px;width:100%;">
                <tr>
                  <td>
                    <p style="margin:0 0 8px;color:#0f172a;font-size:14px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;">${copy.planTitle}</p>
                    <ul style="margin:0;padding:0 0 0 18px;color:#475569;font-size:14px;line-height:2;">
                      ${copy.features.map(f => `<li>${f}</li>`).join('')}
                    </ul>
                  </td>
                </tr>
              </table>
              <table cellpadding="0" cellspacing="0" width="100%">
                <tr>
                  <td align="center">
                    <a href="${copy.ctaUrl}"
                       style="display:inline-block;background:linear-gradient(135deg,#00C8E8,#6B3FE4);color:#ffffff;font-size:15px;font-weight:700;text-decoration:none;padding:14px 36px;border-radius:10px;">
                      ${copy.cta}
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 40px;border-top:1px solid #f1f5f9;text-align:center;">
              <p style="margin:0;color:#94a3b8;font-size:12px;">
                ViralHighlight · <a href="https://viralhighlight.com" style="color:#94a3b8;">viralhighlight.com</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`,
    })
}

// ─── Credits Low Email ────────────────────────────────────────────────────────

export async function sendCreditsLowEmail(to: string, name: string, remaining: number) {
    const resend = getResend()
    if (!resend) return

    const firstName = name?.split(' ')[0] || 'there'
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.viralhighlight.com'

    return resend.emails.send({
        from: FROM,
        to,
        subject: `You have ${remaining} credit${remaining === 1 ? '' : 's'} left — upgrade to keep creating`,
        html: `<!DOCTYPE html>
<html><head><meta charset="utf-8"/></head>
<body style="margin:0;padding:40px 20px;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <div style="max-width:560px;margin:0 auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
    <div style="background:linear-gradient(135deg,#f59e0b,#ef4444);padding:32px;text-align:center;">
      <p style="color:white;margin:0;font-size:40px;">⚡</p>
      <h1 style="color:white;margin:8px 0 0;font-size:22px;font-weight:800;">Running low on credits</h1>
    </div>
    <div style="padding:40px 32px;">
      <p style="color:#475569;line-height:1.7;margin:0 0 24px;">Hey ${firstName}, you have <strong style="color:#ef4444;">${remaining} credit${remaining === 1 ? '' : 's'}</strong> remaining.</p>
      <p style="color:#475569;line-height:1.7;margin:0 0 32px;">Upgrade to <strong>Pro</strong> for 1,000 credits/month + access to premium analytics tools.</p>
      <div style="text-align:center;">
        <a href="${appUrl}/en/pricing" style="display:inline-block;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:white;text-decoration:none;padding:14px 32px;border-radius:10px;font-weight:700;font-size:15px;">Upgrade to Pro →</a>
      </div>
    </div>
  </div>
</body></html>`,
    }).catch(err => console.error('[Email] Credits low email failed:', err))
}

// ─── Upgrade Confirmation Email ───────────────────────────────────────────────

export async function sendUpgradeConfirmationEmail(to: string, name: string) {
    const resend = getResend()
    if (!resend) return

    const firstName = name?.split(' ')[0] || 'there'
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.viralhighlight.com'

    return resend.emails.send({
        from: FROM,
        to,
        subject: `You're now Pro! Welcome to 1,000 credits/month 🎉`,
        html: `<!DOCTYPE html>
<html><head><meta charset="utf-8"/></head>
<body style="margin:0;padding:40px 20px;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <div style="max-width:560px;margin:0 auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
    <div style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:40px 32px;text-align:center;">
      <p style="color:white;margin:0;font-size:48px;">🎉</p>
      <h1 style="color:white;margin:8px 0 0;font-size:26px;font-weight:800;">Welcome to Pro!</h1>
    </div>
    <div style="padding:40px 32px;">
      <p style="color:#475569;line-height:1.7;margin:0 0 24px;">${firstName}, your account is now <strong style="color:#6366f1;">Pro</strong>. Here's what you unlocked:</p>
      <div style="background:#f8fafc;border-radius:12px;padding:24px;margin:0 0 32px;">
        <p style="margin:0 0 10px;color:#0f172a;">✅ <strong>1,000 credits/month</strong></p>
        <p style="margin:0 0 10px;color:#0f172a;">✅ <strong>Profile Analyzer</strong></p>
        <p style="margin:0 0 10px;color:#0f172a;">✅ <strong>Competitor Analyzer</strong></p>
        <p style="margin:0 0 10px;color:#0f172a;">✅ <strong>Video Predictor</strong></p>
        <p style="margin:0;color:#0f172a;">✅ <strong>Viral Radar</strong></p>
      </div>
      <div style="text-align:center;">
        <a href="${appUrl}/en/dashboard" style="display:inline-block;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:white;text-decoration:none;padding:14px 32px;border-radius:10px;font-weight:700;font-size:15px;">Go to Dashboard →</a>
      </div>
    </div>
  </div>
</body></html>`,
    }).catch(err => console.error('[Email] Upgrade confirmation email failed:', err))
}

// ─── Credits Renewed Email ────────────────────────────────────────────────────

const creditsRenewedCopy = {
    en: {
        free: {
            subject: '✨ Your 50 credits have been renewed',
            title: '✨ Credits Renewed!',
            body: (name: string) => `Hey ${name}, your <strong>50 free credits</strong> have just been reset. Time to create something viral!`,
            cta: 'Use your credits →',
            ctaUrl: 'https://viralhighlight.com/en/tools',
            upgrade: 'Need more credits? <a href="https://viralhighlight.com/en/pricing" style="color:#6B3FE4;font-weight:700;">Upgrade to Pro</a> for 1,000 credits/month.',
        },
        pro: {
            subject: '✨ Your 1,000 Pro credits have been renewed',
            title: '✨ Pro Credits Renewed!',
            body: (name: string) => `Hey ${name}, your <strong>1,000 Pro credits</strong> have just been reset. Keep creating viral content!`,
            cta: 'Go to Dashboard →',
            ctaUrl: 'https://viralhighlight.com/en/dashboard',
            upgrade: '',
        },
    },
    es: {
        free: {
            subject: '✨ Tus 50 créditos se han renovado',
            title: '✨ ¡Créditos renovados!',
            body: (name: string) => `Hola ${name}, tus <strong>50 créditos gratuitos</strong> acaban de renovarse. ¡Hora de crear algo viral!`,
            cta: 'Usar mis créditos →',
            ctaUrl: 'https://viralhighlight.com/es/tools',
            upgrade: '¿Necesitas más créditos? <a href="https://viralhighlight.com/es/pricing" style="color:#6B3FE4;font-weight:700;">Hazte Pro</a> y consigue 1.000 créditos al mes.',
        },
        pro: {
            subject: '✨ Tus 1.000 créditos Pro se han renovado',
            title: '✨ ¡Créditos Pro renovados!',
            body: (name: string) => `Hola ${name}, tus <strong>1.000 créditos Pro</strong> acaban de renovarse. ¡Sigue creando contenido viral!`,
            cta: 'Ir al Dashboard →',
            ctaUrl: 'https://viralhighlight.com/es/dashboard',
            upgrade: '',
        },
    },
}

export async function sendCreditsRenewedEmail(
    to: string,
    name: string,
    plan: 'free' | 'pro',
    locale = 'en',
) {
    const resend = getResend()
    if (!resend) return

    const firstName = name?.split(' ')[0] || 'there'
    const lang = (locale === 'es' ? 'es' : 'en') as 'en' | 'es'
    const copy = creditsRenewedCopy[lang][plan]
    const credits = plan === 'pro' ? '1,000' : '50'
    const gradient = plan === 'pro'
        ? 'linear-gradient(135deg,#6366f1,#8b5cf6)'
        : 'linear-gradient(135deg,#00C8E8,#6B3FE4)'

    return resend.emails.send({
        from: FROM,
        to,
        subject: copy.subject,
        html: `<!DOCTYPE html>
<html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;padding:40px 20px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.08);">
        <tr>
          <td style="background:${gradient};padding:36px 40px;text-align:center;">
            <p style="margin:0;color:rgba(255,255,255,0.9);font-size:48px;line-height:1;">✨</p>
            <h1 style="margin:8px 0 0;color:#ffffff;font-size:24px;font-weight:800;">${copy.title}</h1>
          </td>
        </tr>
        <tr>
          <td style="padding:40px;">
            <p style="margin:0 0 24px;color:#475569;font-size:15px;line-height:1.7;">
              ${copy.body(firstName)}
            </p>
            <table cellpadding="0" cellspacing="0" width="100%" style="margin-bottom:28px;">
              <tr>
                <td style="background:#f8fafc;border-radius:12px;padding:20px;text-align:center;">
                  <p style="margin:0 0 4px;color:#64748b;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;">Créditos disponibles</p>
                  <p style="margin:0;font-size:48px;font-weight:800;background:${gradient};-webkit-background-clip:text;-webkit-text-fill-color:transparent;">${credits}</p>
                </td>
              </tr>
            </table>
            <table cellpadding="0" cellspacing="0" width="100%" style="margin-bottom:${copy.upgrade ? '20px' : '0'};">
              <tr>
                <td align="center">
                  <a href="${copy.ctaUrl}" style="display:inline-block;background:${gradient};color:#ffffff;font-size:15px;font-weight:700;text-decoration:none;padding:14px 36px;border-radius:10px;">${copy.cta}</a>
                </td>
              </tr>
            </table>
            ${copy.upgrade ? `<p style="margin:0;color:#94a3b8;font-size:13px;text-align:center;line-height:1.6;">${copy.upgrade}</p>` : ''}
          </td>
        </tr>
        <tr>
          <td style="padding:20px 40px;border-top:1px solid #f1f5f9;text-align:center;">
            <p style="margin:0;color:#94a3b8;font-size:12px;">ViralHighlight · <a href="https://viralhighlight.com" style="color:#94a3b8;">viralhighlight.com</a></p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body></html>`,
    }).catch(err => console.error('[Email] Credits renewed email failed:', err))
}

// ─── Viral Alert Email ────────────────────────────────────────────────────────

const alertCopy = {
    en: {
        subject: (account: string) => `🔥 Viral content detected on ${account}`,
        title: '🔥 Viral Content Detected',
        intro: (account: string, platform: string) =>
            `A post from <strong>${account}</strong> on ${platform} is going viral right now.`,
        scoreLabel: 'Viral Score',
        descLabel: 'Post summary',
        cta: 'View in Viral Radar →',
        ctaUrl: 'https://viralhighlight.com/en/dashboard/viral-radar',
        footer: "You're receiving this because you track this account in Viral Radar.",
    },
    es: {
        subject: (account: string) => `🔥 Contenido viral detectado en ${account}`,
        title: '🔥 Contenido Viral Detectado',
        intro: (account: string, platform: string) =>
            `Una publicación de <strong>${account}</strong> en ${platform} está siendo viral ahora mismo.`,
        scoreLabel: 'Puntuación viral',
        descLabel: 'Resumen del post',
        cta: 'Ver en Viral Radar →',
        ctaUrl: 'https://viralhighlight.com/es/dashboard/viral-radar',
        footer: 'Recibes este email porque sigues esta cuenta en Viral Radar.',
    },
}

export async function sendViralAlertEmail({
    to,
    name,
    locale = 'en',
    accountName,
    platform,
    score,
    description,
}: {
    to: string
    name: string
    locale?: string
    accountName: string
    platform: string
    score: number
    description: string
}) {
    const resend = getResend()
    if (!resend) return

    const copy = alertCopy[locale as 'en' | 'es'] ?? alertCopy.en

    return resend.emails.send({
        from: FROM,
        to,
        subject: copy.subject(accountName),
        html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
</head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.08);">
          <tr>
            <td style="background:linear-gradient(135deg,#00C8E8,#6B3FE4);padding:32px 40px;text-align:center;">
              <h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:800;">${copy.title}</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:40px;">
              <p style="margin:0 0 24px;color:#475569;font-size:15px;line-height:1.6;">
                ${copy.intro(accountName, platform)}
              </p>

              <!-- Score badge -->
              <table cellpadding="0" cellspacing="0" width="100%" style="margin-bottom:24px;">
                <tr>
                  <td style="background:linear-gradient(135deg,#fef3c7,#fde68a);border-radius:12px;padding:16px 20px;">
                    <p style="margin:0 0 4px;color:#92400e;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;">${copy.scoreLabel}</p>
                    <p style="margin:0;color:#78350f;font-size:32px;font-weight:800;">${score}<span style="font-size:16px;">/100</span></p>
                  </td>
                </tr>
              </table>

              <!-- Description -->
              <table cellpadding="0" cellspacing="0" width="100%" style="margin-bottom:28px;">
                <tr>
                  <td style="background:#f8fafc;border-left:3px solid #6B3FE4;border-radius:0 8px 8px 0;padding:14px 16px;">
                    <p style="margin:0 0 4px;color:#6B3FE4;font-size:11px;font-weight:700;text-transform:uppercase;">${copy.descLabel}</p>
                    <p style="margin:0;color:#334155;font-size:14px;line-height:1.5;">${description}</p>
                  </td>
                </tr>
              </table>

              <table cellpadding="0" cellspacing="0" width="100%">
                <tr>
                  <td align="center">
                    <a href="${copy.ctaUrl}"
                       style="display:inline-block;background:linear-gradient(135deg,#00C8E8,#6B3FE4);color:#ffffff;font-size:15px;font-weight:700;text-decoration:none;padding:14px 36px;border-radius:10px;">
                      ${copy.cta}
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 40px;border-top:1px solid #f1f5f9;text-align:center;">
              <p style="margin:0;color:#94a3b8;font-size:12px;">${copy.footer}</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`,
    })
}

// ─── Survey Notification Email ────────────────────────────────────────────────

export async function sendSurveyNotificationEmail({
    userEmail,
    userName,
    stars,
    opinion,
    improvements,
}: {
    userEmail: string
    userName: string
    stars: number
    opinion: string
    improvements: string
}) {
    const resend = getResend()
    if (!resend) return

    const starsDisplay = '⭐'.repeat(stars)

    return resend.emails.send({
        from: FROM,
        to: 'mgantelo@gmail.com',
        subject: `Nueva encuesta: ${starsDisplay} de ${userName}`,
        html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
</head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.08);">
          <tr>
            <td style="background:linear-gradient(135deg,#00C8E8,#6B3FE4);padding:40px 40px 32px;text-align:center;">
              <h1 style="margin:0;color:#ffffff;font-size:28px;font-weight:800;">
                📊 Nueva Encuesta
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:40px;">
              <h2 style="margin:0 0 24px;color:#0f172a;font-size:20px;font-weight:700;">
                Calificación: ${starsDisplay}
              </h2>

              <div style="margin:0 0 28px;padding:16px;background:#f1f5f9;border-left:4px solid #00C8E8;border-radius:8px;">
                <p style="margin:0;color:#475569;font-size:13px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;">Usuario</p>
                <p style="margin:8px 0 0;color:#0f172a;font-size:15px;font-weight:600;">${userName}</p>
                <p style="margin:4px 0 0;color:#64748b;font-size:14px;">${userEmail}</p>
              </div>

              ${opinion ? `
              <div style="margin:0 0 28px;">
                <p style="margin:0 0 8px;color:#0f172a;font-size:13px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;">Opinión sobre la app</p>
                <p style="margin:0;color:#475569;font-size:15px;line-height:1.6;padding:12px;background:#f8fafc;border-radius:8px;border-left:4px solid #6B3FE4;">
                  ${opinion.replace(/\n/g, '<br />')}
                </p>
              </div>
              ` : ''}

              ${improvements ? `
              <div style="margin:0 0 20px;">
                <p style="margin:0 0 8px;color:#0f172a;font-size:13px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;">Mejoras solicitadas</p>
                <p style="margin:0;color:#475569;font-size:15px;line-height:1.6;padding:12px;background:#f8fafc;border-radius:8px;border-left:4px solid #10B981;">
                  ${improvements.replace(/\n/g, '<br />')}
                </p>
              </div>
              ` : ''}

              <p style="margin:20px 0 0;color:#94a3b8;font-size:12px;">Encuesta recibida el ${new Date().toLocaleString('es-ES')}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 40px;border-top:1px solid #f1f5f9;text-align:center;">
              <p style="margin:0;color:#94a3b8;font-size:12px;">ViralHighlight Survey System</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`,
    })
}
