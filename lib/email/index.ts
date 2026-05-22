import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)
const FROM = process.env.RESEND_FROM_EMAIL || 'ViralHighlight <info@viralhighlight.com>'

export async function sendWelcomeEmail(to: string, name: string) {
    if (!process.env.RESEND_API_KEY) return

    const firstName = name?.split(' ')[0] || 'there'

    await resend.emails.send({
        from: FROM,
        to,
        subject: `Welcome to ViralHighlight, ${firstName}! 🚀`,
        html: `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f8fafc; margin: 0; padding: 40px 20px;">
  <div style="max-width: 560px; margin: 0 auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08);">

    <div style="background: linear-gradient(135deg, #6366f1, #8b5cf6); padding: 40px 32px; text-align: center;">
      <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 800;">ViralHighlight</h1>
      <p style="color: rgba(255,255,255,0.85); margin: 8px 0 0; font-size: 15px;">AI Tools for Social Media Creators</p>
    </div>

    <div style="padding: 40px 32px;">
      <h2 style="color: #0f172a; font-size: 22px; margin: 0 0 16px;">Welcome, ${firstName}! 👋</h2>
      <p style="color: #475569; line-height: 1.7; margin: 0 0 24px;">
        Your account is ready. You have <strong style="color: #6366f1;">50 free credits</strong> to start creating viral content right now.
      </p>

      <h3 style="color: #0f172a; font-size: 16px; margin: 0 0 12px;">Start with these tools:</h3>
      <ul style="color: #475569; line-height: 2; padding-left: 20px; margin: 0 0 32px;">
        <li><strong>Hook Generator</strong> — Stop the scroll in 1.5 seconds</li>
        <li><strong>Hashtag Generator</strong> — Reach the right audience</li>
        <li><strong>Script Generator</strong> — Full video scripts that convert</li>
        <li><strong>Caption Generator</strong> — Captions that drive saves &amp; shares</li>
      </ul>

      <div style="text-align: center; margin: 32px 0;">
        <a href="${process.env.NEXT_PUBLIC_APP_URL || 'https://www.viralhighlight.com'}/en/tools"
           style="display: inline-block; background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white; text-decoration: none; padding: 14px 32px; border-radius: 10px; font-weight: 700; font-size: 15px;">
          Start Creating Now →
        </a>
      </div>

      <p style="color: #94a3b8; font-size: 13px; text-align: center; margin: 0;">
        Questions? Reply to this email — we read every message.
      </p>
    </div>
  </div>
</body>
</html>`,
    }).catch(err => console.error('[Email] Welcome email failed:', err))
}

export async function sendCreditsLowEmail(to: string, name: string, remaining: number) {
    if (!process.env.RESEND_API_KEY) return

    const firstName = name?.split(' ')[0] || 'there'
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.viralhighlight.com'

    await resend.emails.send({
        from: FROM,
        to,
        subject: `You have ${remaining} credit${remaining === 1 ? '' : 's'} left — upgrade to keep creating`,
        html: `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f8fafc; margin: 0; padding: 40px 20px;">
  <div style="max-width: 560px; margin: 0 auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08);">

    <div style="background: linear-gradient(135deg, #f59e0b, #ef4444); padding: 32px; text-align: center;">
      <p style="color: white; margin: 0; font-size: 40px;">⚡</p>
      <h1 style="color: white; margin: 8px 0 0; font-size: 22px; font-weight: 800;">Running low on credits</h1>
    </div>

    <div style="padding: 40px 32px;">
      <p style="color: #475569; line-height: 1.7; margin: 0 0 24px;">
        Hey ${firstName}, you have <strong style="color: #ef4444;">${remaining} credit${remaining === 1 ? '' : 's'}</strong> remaining this month.
      </p>
      <p style="color: #475569; line-height: 1.7; margin: 0 0 32px;">
        Upgrade to <strong>Pro</strong> for 1,000 credits/month + access to premium analytics tools.
      </p>

      <div style="text-align: center;">
        <a href="${appUrl}/en/pricing"
           style="display: inline-block; background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white; text-decoration: none; padding: 14px 32px; border-radius: 10px; font-weight: 700; font-size: 15px;">
          Upgrade to Pro →
        </a>
      </div>
    </div>
  </div>
</body>
</html>`,
    }).catch(err => console.error('[Email] Credits low email failed:', err))
}

export async function sendUpgradeConfirmationEmail(to: string, name: string) {
    if (!process.env.RESEND_API_KEY) return

    const firstName = name?.split(' ')[0] || 'there'
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.viralhighlight.com'

    await resend.emails.send({
        from: FROM,
        to,
        subject: `You're now Pro! Welcome to 1,000 credits/month 🎉`,
        html: `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f8fafc; margin: 0; padding: 40px 20px;">
  <div style="max-width: 560px; margin: 0 auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08);">

    <div style="background: linear-gradient(135deg, #6366f1, #8b5cf6); padding: 40px 32px; text-align: center;">
      <p style="color: white; margin: 0; font-size: 48px;">🎉</p>
      <h1 style="color: white; margin: 8px 0 0; font-size: 26px; font-weight: 800;">Welcome to Pro!</h1>
    </div>

    <div style="padding: 40px 32px;">
      <p style="color: #475569; line-height: 1.7; margin: 0 0 24px;">
        ${firstName}, your account is now <strong style="color: #6366f1;">Pro</strong>. Here's what you unlocked:
      </p>

      <div style="background: #f8fafc; border-radius: 12px; padding: 24px; margin: 0 0 32px;">
        <p style="margin: 0 0 10px; color: #0f172a;">✅ <strong>1,000 credits/month</strong></p>
        <p style="margin: 0 0 10px; color: #0f172a;">✅ <strong>Profile Analyzer</strong> — Full account breakdown</p>
        <p style="margin: 0 0 10px; color: #0f172a;">✅ <strong>Competitor Analyzer</strong> — See what's working for others</p>
        <p style="margin: 0 0 10px; color: #0f172a;">✅ <strong>Video Predictor</strong> — Predict viral potential before posting</p>
        <p style="margin: 0; color: #0f172a;">✅ <strong>Viral Radar</strong> — Real-time viral content detection</p>
      </div>

      <div style="text-align: center;">
        <a href="${appUrl}/en/dashboard"
           style="display: inline-block; background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white; text-decoration: none; padding: 14px 32px; border-radius: 10px; font-weight: 700; font-size: 15px;">
          Go to Dashboard →
        </a>
      </div>
    </div>
  </div>
</body>
</html>`,
    }).catch(err => console.error('[Email] Upgrade confirmation email failed:', err))
}
