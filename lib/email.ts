import { Resend } from 'resend'

const FROM = 'ViralHighlight <info@viralhighlight.com>'

export async function sendWelcomeEmail({ to, name }: { to: string; name: string }) {
    if (!process.env.RESEND_API_KEY) return
    const resend = new Resend(process.env.RESEND_API_KEY)
    return resend.emails.send({
        from: FROM,
        to,
        subject: 'Welcome to ViralHighlight 🚀',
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
          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#00C8E8,#6B3FE4);padding:40px 40px 32px;text-align:center;">
              <h1 style="margin:0;color:#ffffff;font-size:28px;font-weight:800;letter-spacing:-0.5px;">
                Viral<span style="opacity:0.85;">Highlight</span>
              </h1>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:40px;">
              <h2 style="margin:0 0 12px;color:#0f172a;font-size:22px;font-weight:700;">
                Welcome, ${name}! 👋
              </h2>
              <p style="margin:0 0 20px;color:#475569;font-size:15px;line-height:1.6;">
                Your free account is ready. You can start using our AI tools right now — no setup needed.
              </p>

              <table cellpadding="0" cellspacing="0" style="background:#f1f5f9;border-radius:12px;padding:20px;margin:0 0 28px;width:100%;">
                <tr>
                  <td>
                    <p style="margin:0 0 8px;color:#0f172a;font-size:14px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;">Your free plan includes:</p>
                    <ul style="margin:0;padding:0 0 0 18px;color:#475569;font-size:14px;line-height:2;">
                      <li>50 AI credits per month</li>
                      <li>Hook, caption &amp; hashtag generators</li>
                      <li>Video ideas &amp; title generator</li>
                      <li>Bio generator &amp; character counter</li>
                      <li>English &amp; Spanish support</li>
                    </ul>
                  </td>
                </tr>
              </table>

              <table cellpadding="0" cellspacing="0" width="100%">
                <tr>
                  <td align="center">
                    <a href="https://viralhighlight.com/en/tools"
                       style="display:inline-block;background:linear-gradient(135deg,#00C8E8,#6B3FE4);color:#ffffff;font-size:15px;font-weight:700;text-decoration:none;padding:14px 36px;border-radius:10px;">
                      Start creating →
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- Footer -->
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
