import { Resend } from 'resend'
import { LOCALE_TAGS, toLocale } from '@/lib/i18n/locales'
import { getServerTranslator } from '@/lib/i18n/messages'

const FROM = 'ViralHighlight <info@viralhighlight.com>'

function getResend() {
    if (!process.env.RESEND_API_KEY) return null
    return new Resend(process.env.RESEND_API_KEY)
}

// ─── Welcome Email ────────────────────────────────────────────────────────────

const WELCOME_FEATURES = ['credits', 'generators', 'ideas', 'bio', 'languages'] as const

export async function sendWelcomeEmail(to: string, name: string, locale = 'en') {
    const resend = getResend()
    if (!resend) return

    const lang = toLocale(locale)
    const t = await getServerTranslator(lang, 'emails.welcome')
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://viralhighlight.com'
    const copy = {
        subject: t('subject'),
        greeting: t('greeting', { name }),
        body: t('body'),
        planTitle: t('plan_title'),
        features: WELCOME_FEATURES.map(f => t(`features.${f}`)),
        cta: t('cta'),
        ctaUrl: `${appUrl}/${lang}/tools`,
    }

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
                ${copy.greeting}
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

export async function sendCreditsLowEmail(to: string, name: string, remaining: number, locale = 'en') {
    const resend = getResend()
    if (!resend) return

    const lang = toLocale(locale)
    const t = await getServerTranslator(lang, 'emails')
    const firstName = name?.split(' ')[0] || t('fallback_name')
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://viralhighlight.com'

    return resend.emails.send({
        from: FROM,
        to,
        subject: t('credits_low.subject', { count: remaining }),
        html: `<!DOCTYPE html>
<html><head><meta charset="utf-8"/></head>
<body style="margin:0;padding:40px 20px;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <div style="max-width:560px;margin:0 auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
    <div style="background:linear-gradient(135deg,#f59e0b,#ef4444);padding:32px;text-align:center;">
      <p style="color:white;margin:0;font-size:40px;">⚡</p>
      <h1 style="color:white;margin:8px 0 0;font-size:22px;font-weight:800;">${t('credits_low.title')}</h1>
    </div>
    <div style="padding:40px 32px;">
      <p style="color:#475569;line-height:1.7;margin:0 0 24px;">${t.markup('credits_low.body', { name: firstName, count: remaining, strong: chunks => `<strong style="color:#ef4444;">${chunks}</strong>` })}</p>
      <p style="color:#475569;line-height:1.7;margin:0 0 32px;">${t.markup('credits_low.upgrade', { strong: chunks => `<strong>${chunks}</strong>` })}</p>
      <div style="text-align:center;">
        <a href="${appUrl}/${lang}/pricing" style="display:inline-block;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:white;text-decoration:none;padding:14px 32px;border-radius:10px;font-weight:700;font-size:15px;">${t('credits_low.cta')}</a>
      </div>
    </div>
  </div>
</body></html>`,
    }).catch(err => console.error('[Email] Credits low email failed:', err))
}

// ─── Upgrade Confirmation Email ───────────────────────────────────────────────

export async function sendUpgradeConfirmationEmail(to: string, name: string, locale = 'en') {
    const resend = getResend()
    if (!resend) return

    const lang = toLocale(locale)
    const t = await getServerTranslator(lang, 'emails')
    const firstName = name?.split(' ')[0] || t('fallback_name')
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://viralhighlight.com'

    return resend.emails.send({
        from: FROM,
        to,
        subject: t('upgrade.subject'),
        html: `<!DOCTYPE html>
<html><head><meta charset="utf-8"/></head>
<body style="margin:0;padding:40px 20px;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <div style="max-width:560px;margin:0 auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
    <div style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:40px 32px;text-align:center;">
      <p style="color:white;margin:0;font-size:48px;">🎉</p>
      <h1 style="color:white;margin:8px 0 0;font-size:26px;font-weight:800;">${t('upgrade.title')}</h1>
    </div>
    <div style="padding:40px 32px;">
      <p style="color:#475569;line-height:1.7;margin:0 0 24px;">${t.markup('upgrade.body', { name: firstName, strong: chunks => `<strong style="color:#6366f1;">${chunks}</strong>` })}</p>
      <div style="background:#f8fafc;border-radius:12px;padding:24px;margin:0 0 32px;">
        <p style="margin:0 0 10px;color:#0f172a;">✅ <strong>${t('upgrade.feature_credits')}</strong></p>
        <p style="margin:0 0 10px;color:#0f172a;">✅ <strong>${t('upgrade.feature_profile')}</strong></p>
        <p style="margin:0 0 10px;color:#0f172a;">✅ <strong>${t('upgrade.feature_competitor')}</strong></p>
        <p style="margin:0 0 10px;color:#0f172a;">✅ <strong>${t('upgrade.feature_predictor')}</strong></p>
        <p style="margin:0;color:#0f172a;">✅ <strong>${t('upgrade.feature_radar')}</strong></p>
      </div>
      <div style="text-align:center;">
        <a href="${appUrl}/${lang}/dashboard" style="display:inline-block;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:white;text-decoration:none;padding:14px 32px;border-radius:10px;font-weight:700;font-size:15px;">${t('upgrade.cta')}</a>
      </div>
    </div>
  </div>
</body></html>`,
    }).catch(err => console.error('[Email] Upgrade confirmation email failed:', err))
}

// ─── Credits Renewed Email ────────────────────────────────────────────────────

export async function sendCreditsRenewedEmail(
    to: string,
    name: string,
    plan: 'free' | 'pro',
    locale = 'en',
) {
    const resend = getResend()
    if (!resend) return

    const lang = toLocale(locale)
    const t = await getServerTranslator(lang, 'emails')
    const firstName = name?.split(' ')[0] || t('fallback_name')
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://viralhighlight.com'
    const amount = plan === 'pro' ? 1000 : 50
    const credits = new Intl.NumberFormat(LOCALE_TAGS[lang]).format(amount)
    const strong = (chunks: string) => `<strong>${chunks}</strong>`
    const copy = {
        subject: t(`credits_renewed.${plan}.subject`, { credits }),
        title: t(`credits_renewed.${plan}.title`),
        body: t.markup(`credits_renewed.${plan}.body`, { name: firstName, credits, strong }),
        cta: t(`credits_renewed.${plan}.cta`),
        ctaUrl: plan === 'pro' ? `${appUrl}/${lang}/dashboard` : `${appUrl}/${lang}/tools`,
        upgrade: plan === 'pro'
            ? ''
            : t.markup('credits_renewed.free.upgrade', {
                link: chunks => `<a href="${appUrl}/${lang}/pricing" style="color:#6B3FE4;font-weight:700;">${chunks}</a>`,
            }),
    }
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
              ${copy.body}
            </p>
            <table cellpadding="0" cellspacing="0" width="100%" style="margin-bottom:28px;">
              <tr>
                <td style="background:#f8fafc;border-radius:12px;padding:20px;text-align:center;">
                  <p style="margin:0 0 4px;color:#64748b;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;">${t('credits_renewed.available')}</p>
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

export async function sendViralAlertEmail({
    to,
    name,
    locale = 'en',
    accountName,
    platform,
    score,
    views,
    multiplier,
}: {
    to: string
    name: string
    locale?: string
    accountName: string
    platform: string
    score: number
    views: number
    multiplier: number
}) {
    const resend = getResend()
    if (!resend) return

    const lang = toLocale(locale)
    const t = await getServerTranslator(lang, 'emails.viral_alert')
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://viralhighlight.com'
    const copy = {
        subject: t('subject', { account: accountName }),
        title: t('title'),
        intro: t.markup('intro', { account: accountName, platform, strong: chunks => `<strong>${chunks}</strong>` }),
        scoreLabel: t('score_label'),
        descLabel: t('desc_label'),
        cta: t('cta'),
        ctaUrl: `${appUrl}/${lang}/dashboard/viral-radar`,
        footer: t('footer'),
    }
    const description = t('description', {
        score,
        views: new Intl.NumberFormat(LOCALE_TAGS[lang]).format(views),
        multiplier: multiplier.toFixed(1),
    })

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
            <td style="background:linear-gradient(135deg,#00C8E8,#6B3FE4);padding:32px 40px;text-align:center;">
              <h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:800;">${copy.title}</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:40px;">
              <p style="margin:0 0 24px;color:#475569;font-size:15px;line-height:1.6;">
                ${copy.intro}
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
